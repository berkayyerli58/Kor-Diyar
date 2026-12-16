/* Kor Diyar — özgün eşya ikonları, görsel çanta ve NPC marketi. */
const kdPotIcons={hp_m:1,hp_l:2,mp_s:3,mp_l:4,swift:5,fury:6,iron:7,wis:8,luckg:9,hunt:10,ward:11,town:12,tele:13};
const kdMatIcons={change:31,add:31,protect:32,luck:32,upstone:33,claw:34,hide:35,bone:34,shade:30,frost:30};
const kdGearIcons={silah:[18,36,19,37,38],zirh:[39,40,24,41,41],kask:[42,25,43,43,43],ayak:[44,45,26,26,26],kolye:[46,46,27,47,47],kalkan:[29,29,29,29,29]};
function kdSprite(n){const second=n>=36,m=second?4:6,i=second?n-36:n;return '<span class="kd-icon'+(second?' kd-icon2':'')+'" aria-hidden="true" style="--kx:'+(i%m)*100/(m-1)+'%;--ky:'+Math.floor(i/m)*100/(m-1)+'%"></span>'}
function kdItemIcon(it){return kdSprite((kdGearIcons[it.type]||[18])[it.tier]??18)}
function kdMatIcon(id){const m=MATDEF[id]||{};return kdSprite(m.pot?kdPotIcons[m.pot]??0:m.chest?17:m.book!==undefined?14:m.scroll?13:kdMatIcons[id]??30)}
function kdCryIcon(id){return kdSprite(({fire:48,ice:49,bolt:50,earth:51,soul:31,shadow:30})[id.split('_')[0]]??30)}
function kdRewardIcon(d){return d.kind==='item'?kdItemIcon(d.it):d.kind==='pot'?kdSprite(0):d.kind==='cry'?kdCryIcon(d.id):kdMatIcon(d.id)}
for(const [k,n] of Object.entries({hp_m:'Can İksiri (Orta)',hp_l:'Can İksiri (Büyük)',mp_s:'SP İksiri (Küçük)',mp_l:'SP İksiri (Büyük)'})){POT_DEF[k].n=n;MATDEF['pot_'+k].n=n}
let kdBagTab='all',kdSelected=null,kdShopTab='pot',kdShopQty=1;
const kdHp={id:'hp',name:'Can İksiri (Küçük)',desc:'Canın %35’ini yeniler. Q tuşuyla da kullanılır.',color:'#ff8989',art:()=>kdSprite(0),action:'İç',group:'pot'};
function kdStacks(){return [
 {...kdHp,count:P.pot||0},
 ...Object.entries(P.mats||{}).filter(([id,q])=>q>0&&MATDEF[id]).map(([id,count])=>{const m=MATDEF[id];return{id,count,name:m.n,desc:m.d,color:m.c,art:()=>kdMatIcon(id),action:m.chest?'Aç':m.book!==undefined||m.scroll?'Oku':m.pot?'Kullan':'',group:m.pot&&!POT_DEF[m.pot]?.scroll?'pot':'loot'}}),
 ...Object.entries(P.cry||{}).filter(([id,q])=>q>0&&CRY[id.split('_')[0]]).map(([id,count])=>({id:'cry:'+id,count,name:cryName(id),desc:'Simyacıda takılabilir veya birleştirilebilir.',color:CRY[id.split('_')[0]].c,art:()=>kdCryIcon(id),action:'',group:'loot'}))
 ].filter(x=>x.count>0)}
const kdTabs=(tabs,current,key)=>'<div class="kd-tabs">'+tabs.map(([id,n])=>'<button type="button" class="kd-tab '+(id===current?'on':'')+'" data-kd-'+key+'="'+id+'" aria-pressed="'+(id===current)+'">'+n+'</button>').join('')+'</div>';
function kdStackDetail(st){if(!st)return '<div class="kd-empty">Bir eşya seçerek açıklamasını görebilirsin.</div>';return '<div class="kd-detail"><div class="kd-tile">'+st.art()+'</div><div><b style="color:'+st.color+'">'+esc(st.name)+'</b><small>'+esc(st.desc||'')+' · '+fmt(st.count)+' adet</small></div>'+(st.action?'<button class="mb sm" '+(st.id==='hp'?'data-kd-hp-use':'data-use="'+esc(st.id)+'"')+'>'+st.action+'</button>':'')+'</div>'}
{
 const prev=renderInv;
 renderInv=function(){
  prev();
  const bd=$('#wInv .bd'),eq=$('#eqs'),grid=$('#grid'),actions=$('#invAct');
  let nav=$('#kdBagNav');if(!nav){nav=document.createElement('div');nav.id='kdBagNav';bd.prepend(nav)}
  nav.innerHTML='<div class="kd-wallet"><b>'+fmt(P.gold)+' <small>akçe</small></b><span>Ekipman '+P.inv.length+'/'+INV_N+'</span></div>'+kdTabs([['all','Tümü'],['gear','Ekipman'],['pot','İksirler'],['loot','Ganimet']],kdBagTab,'bag');
  const showGear=kdBagTab==='all'||kdBagTab==='gear';
  eq.hidden=grid.hidden=actions.hidden=!showGear;
  const st=kdStacks().filter(s=>kdBagTab==='all'||s.group===kdBagTab);
  if(!st.some(s=>s.id===kdSelected))kdSelected=null;
  $('#mats').innerHTML=kdBagTab==='gear'?'':'<div class="kd-stack-head">'+(kdBagTab==='pot'?'İksirler':kdBagTab==='loot'?'Ganimet ve malzemeler':'İksirler ve ganimet')+' <span>'+st.length+' çeşit</span></div><div class="kd-stack-grid">'+(st.length?st.map(s=>'<button type="button" class="kd-tile '+(s.id===kdSelected?'on':'')+'" data-kd-stack="'+esc(s.id)+'" title="'+esc(s.name)+' · '+fmt(s.count)+' adet" aria-label="'+esc(s.name)+' · '+fmt(s.count)+' adet">'+s.art()+'<span class="kd-count">'+fmt(s.count)+'</span></button>').join(''):'<p class="kd-empty">Henüz bu kategoride eşyan yok.</p>')+'</div>'+kdStackDetail(st.find(s=>s.id===kdSelected));
 };
}
function kdCatalog(){
 const pot=[{...kdHp,price:40,sku:'hp'}],scroll=[],gear=[];
 for(const [k,p] of Object.entries(POT_DEF)){const m=MATDEF['pot_'+k];(p.scroll?scroll:pot).push({sku:'pot:'+k,name:m.n,desc:m.d,color:m.c,price:p.price,art:()=>kdMatIcon('pot_'+k),count:P.mats['pot_'+k]||0})}
 const types=SHOPF==='w'?['silah']:SHOPF==='a'?SLOTS.filter(t=>t!=='silah'):SLOTS;
 for(const type of types){const T=TYPES[type];if(!T)continue;for(const {t,price} of SHOPW){const tierPrice=Math.max(40,Math.round(price*({silah:1,zirh:.8,kask:.55,ayak:.5,kolye:.65,kalkan:.6}[type]||.6)/10)*10);gear.push({sku:'gear:'+type+':'+t,name:T.tiers[t],desc:'Seviye '+(t*7+1)+'+ · '+T.sl+' +'+T.base[t],color:'#e3d9be',price:tierPrice,art:()=>kdItemIcon({type,tier:t}),type,t})}}
 return{pot,scroll,gear};
}
function kdRenderShop(){
 const catalog=kdCatalog(),gear=kdShopTab==='gear',rows=catalog[kdShopTab]||[];
 const q=gear?1:kdShopQty,who=SHOPF==='w'?'Silahçı Kerem':SHOPF==='a'?'Zırhçı Melike':'Tüccar Ayaz';
 $('#sysT').textContent=who+' · Market';
 const B=$('#sysBd'),old=B.scrollTop;
 B.innerHTML='<div class="kd-market-head"><div><b>'+fmt(P.gold)+'</b><small> akçe</small></div><span>Çanta '+P.inv.length+'/'+INV_N+'</span></div>'+kdTabs([['pot','İksirler'],['gear','Ekipman'],['scroll','Parşömenler']],kdShopTab,'shop')+
 (!gear?'<div class="kd-qty"><span>Satın alma adedi</span>'+[1,10,50].map(n=>'<button class="kd-tab '+(q===n?'on':'')+'" data-kd-qty="'+n+'" aria-pressed="'+(q===n)+'">×'+n+'</button>').join('')+'</div>':'')+
 '<div class="kd-shop-grid">'+rows.map(r=>'<div class="kd-shop-card"><div class="kd-tile">'+r.art()+'</div><div class="kd-shop-name"><b style="color:'+r.color+'">'+esc(r.name)+'</b><small>'+esc(r.desc)+'</small>'+(!gear?'<small>Çantada: '+fmt(r.sku==='hp'?P.pot:r.count||0)+'</small>':'')+'</div><button class="mb sm kd-price" data-kd-buy="'+r.sku+'" '+(P.gold<r.price*q||gear&&invFree()<1?'disabled':'')+'>'+fmt(r.price*q)+' akçe</button></div>').join('')+'</div><p class="kd-empty">Ekipman satmak için envanterden seçip Sat düğmesine bas.</p>';
 B.scrollTop=old;
}
{
 const prev=renderSysBody;renderSysBody=function(){if(sysKind!=='shop')return prev();if(!$('#wSys').hidden)kdRenderShop()};
 const open=openSys;openSys=function(k){if(k==='shop'){kdShopTab=/silahci|zirhci/.test(NPC_OPEN_ID())?'gear':'pot';kdShopQty=1}open(k)};
}
function kdBuy(sku){if(sysKind!=='shop'||$('#wSys').hidden||dead)return;if(!nearNpc('tuccar')){log('Alışveriş için tüccarın yanına git.','#ff8a70');return}const row=(kdCatalog()[kdShopTab]||[]).find(r=>r.sku===sku);if(!row)return;
 const gear=!!row.type,q=gear?1:kdShopQty,total=row.price*q;if(P.gold<total||gear&&invFree()<1)return;
 if(gear)P.inv.push(makeItem(row.type,row.t*7,0,0));else if(sku==='hp')P.pot+=q;else{const k='pot_'+sku.slice(4);P.mats[k]=(P.mats[k]||0)+q}
 P.gold-=total;log('Satın alındı: '+row.name+(q>1?' ×'+q:''),'#f3d36a');tone(990,.06,'sine',.03);refreshWins();save();
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-kd-bag],[data-kd-stack],[data-kd-hp-use],[data-kd-shop],[data-kd-qty],[data-kd-buy]');if(!el)return;const d=el.dataset;
 if(d.kdBag&&['all','gear','pot','loot'].includes(d.kdBag)){kdBagTab=d.kdBag;kdSelected=null;renderInv()}
 if(d.kdStack){kdSelected=d.kdStack;renderInv()}
 if(d.kdHpUse!==undefined){const p=P.pot;potion();if(P.pot!==p){refreshWins();save()}}
 if(d.kdShop&&['pot','gear','scroll'].includes(d.kdShop)){kdShopTab=d.kdShop;kdShopQty=1;kdRenderShop();$('#sysBd').scrollTop=0}
 if(d.kdQty&&[1,10,50].includes(+d.kdQty)){kdShopQty=+d.kdQty;kdRenderShop()}
 if(d.kdBuy)kdBuy(d.kdBuy);
});
/* İlk 20 seviyenin görev zinciri; eski görev kimlikleri ve oyuncu kayıtları korunur. */
Object.assign(QUEST_DEF.find(q=>q.id==='q2'),{lvl:5});
Object.assign(QUEST_DEF.find(q=>q.id==='q4'),{lvl:10,name:'Beceriye İlk Adım',d:'Bir beceri parşömeni veya sınıfına ait beceri kitabı oku.'});
Object.assign(QUEST_DEF.find(q=>q.id==='q7'),{lvl:12});
Object.assign(QUEST_DEF.find(q=>q.id==='q8'),{lvl:16});
QUEST_DEF.push(
 {id:'q9',name:'Yağmacıların İzinde',d:'15 Ork Yağmacı yen.',ev:'kill',t:'domuz',n:15,lvl:10,rw:{gold:2800,exp:3000,mats:{pot_mp_s:8,book0:1}}},
 {id:'q10',name:'Kemik Sınırı',d:'12 Kemik Akıncı yen.',ev:'kill',t:'kemik',n:12,lvl:12,rw:{gold:4500,exp:4500,mats:{pot_hp_l:5,pot_mp_l:4}}},
 {id:'q11',name:'Gölge Avı',d:'10 Gölge İblis yen.',ev:'kill',t:'orumcek',n:10,lvl:18,rw:{gold:7000,exp:8500,mats:{upstone:4,pot_mp_l:5}}},
 {id:'q12',name:'Gölge Mührü',d:'Gölge Kuyusu Mührü’nü yok et.',ev:'seal',t:'s3',n:1,lvl:20,rw:{gold:11000,exp:13000,mats:{protect:2,pot_hp_l:10}}});
QUEST_DEF.sort((a,b)=>a.lvl-b.lvl);
