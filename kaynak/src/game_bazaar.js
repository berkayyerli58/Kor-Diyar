// One write-ahead reservation per save. Retry the same command after a lost reply.
let kdBazLink=()=>null,kdBazRoom='',kdBazBusy=false,kdBazWin=null,kdBazBoard=null;
const kdBazKey='kd_yelkor_market_v1';
function kdBazSave(){
 save();
 const q=ls(charKey(ACC.user,ACC.slot));
 if(!q||q.bazId!==P.bazId||q.bazPending?.cmd.key!==P.bazPending?.cmd.key||q.gold!==P.gold)throw Error('Kayıt alanını kontrol et.');
}
function kdBazRoute(viewOnly=false){
 const server=kdBazLink();
 if(server)return server;
 if(!P.bazId&&!viewOnly){P.bazId=crypto.randomUUID();kdBazSave()}
 const actor=P.bazId||'visitor',name=P.name;
 const request=async cmd=>{
  const work=()=>{
   const db=JSON.parse(localStorage.getItem(kdBazKey)||'{}');
   const data=kdBazaar(db,actor,name,cmd,Date.now());
   if(cmd.op!=='view')localStorage.setItem(kdBazKey,JSON.stringify(db));
   return data
  };

  return navigator.locks?navigator.locks.request(kdBazKey,work):work()
 };
 return {id:'local-'+actor,request}
}
function kdBazMat(id){
 if(id==='hp')return [P,'pot'];
 if(typeof id!=='string')return;
 if(id.startsWith('cry:')&&Object.hasOwn(CRY,id.slice(4).split('_')[0])&&/^cry:[a-z]+_\d+$/.test(id))return [P.cry,id.slice(4)];
 if(Object.hasOwn(MATDEF,id)&&id!=='pazar'&&!id.startsWith('mnt_'))return [P.mats,id]
}
function kdBazLabel(c){
 if(c.it)return itemName(c.it);
 return (c.id==='hp'?kdHp.name:c.id.startsWith('cry:')?cryName(c.id.slice(4)):MATDEF[c.id].n)+' × '+c.qty
}
function kdBazArt(c){
 return c.it?kdItemIcon(c.it):c.id==='hp'?kdSprite(0):c.id.startsWith('cry:')?kdCryIcon(c.id.slice(4)):kdMatIcon(c.id)
}
function kdBazValid(c){
 if(!c||!Number.isSafeInteger(c.qty)||c.qty<1||c.qty>99999)return false;
 if(!c.it)return !!kdBazMat(c.id);
 const i=c.it;
 return (!i.b||Array.isArray(i.b)&&i.b.length<=7)&&(!i.s||Array.isArray(i.s))&&Number.isInteger(i.r??0)&&(i.r??0)>=0&&(i.r??0)<=6&&c.qty===1&&!i.bound&&!i.locked&&!i.rod&&Object.hasOwn(TYPES,i.type)&&Number.isInteger(i.tier)&&!!TYPES[i.type]?.tiers?.[i.tier]&&(!i.gearClass||KD_PLAYABLE_CLASSES.includes(i.gearClass))
}
function kdBazGive(c,restore){
 if(!kdBazValid(c))throw Error('Eşya bu sürümde desteklenmiyor.');
 if(c.it){
  if(invFree()<1)throw Error('Çantada yer açıp teslimatı tamamla.');
  const it=restore?c.it:kdTrItem(c.it);
  if(!it)throw Error('Ekipman doğrulanamadı.');
  P.inv.push(it)
 }else{const [bag,k]=kdBazMat(c.id);bag[k]=(bag[k]||0)+c.qty}
}
async function kdBazSend(cmd,ref){
 if(kdBazBusy)return;
 const hero=P,route=kdBazRoute();
 if(!route.id)throw Error('Bu oda pazar desteklemiyor. Yerel pazara dön veya geliştirme odasına bağlan.');
 kdBazBusy=true;
 try{
  if(cmd){
   if(route.id.startsWith('local-')&&!navigator.locks)throw Error('Pazar için güvenli tarayıcı bağlantısı gerekli.');
   if(dead||kdTrade||hero.bazPending||kdBazBoard?.route!==route.id)throw Error('Pazarı yenile veya önce bekleyen işlemi tamamla.');
   cmd.key=crypto.randomUUID();cmd.prev=kdBazBoard.last;
   if(cmd.op==='sell'){
    if(DGS.on||Math.hypot(P.x-VILLAGE.x,P.z-VILLAGE.z)>KD_PLAZA_R||!walkable(P.x,P.z))throw Error('Yelkor meydanında boş bir noktaya git.');
    cmd.x=P.x;cmd.z=P.z;
    cmd.pack=!kdBazBoard.list.some(l=>l.mine&&!l.closed);
    if(cmd.pack&&!(P.mats.pazar>0))throw Error('Tüccardan Pazar Paketi al.');
    const c=cmd.cargo;
    if(!kdBazValid(c))throw Error('Eşya veya adet geçersiz.');
    if(!/^[-\p{L}\p{N} .]{1,24}$/u.test(cmd.title))throw Error('Tezgâh adına yalnızca harf, rakam, boşluk, nokta veya tire yaz.');
    if(c.it){
     const i=P.inv.indexOf(ref);
     if(i<0||JSON.stringify(ref)!==JSON.stringify(c.it))throw Error('Eşya değişti. Yeniden seç.');
     P.inv.splice(i,1);sel=null
    }else{
     const [bag,k]=kdBazMat(c.id);
     if(!(bag[k]>=c.qty))throw Error('Yetersiz adet.');
     bag[k]-=c.qty
    }
    if(cmd.pack)P.mats.pazar--;
   }else if(cmd.op==='buy'||cmd.op==='cancel'){
    const l=kdBazBoard.list.find(l=>l.id===cmd.id);
    if(!l||!kdBazValid(l.cargo))throw Error('İlanı yenile.');
    if(l.cargo.it&&invFree()<1)throw Error('Çantada yer aç.');
    if(cmd.op==='buy'){
     if(l.price!==cmd.price||!(P.gold>=l.price))throw Error('Fiyatı ve bakiyeni kontrol et.');
     P.gold-=l.price
    }
   }
   P.bazPending={route:route.id,cmd};
  }
  const task=P.bazPending;
  if(task&&task.route!==route.id)throw Error('Bekleyen işlem için önceki pazara bağlan.');
  if(task)kdBazSave();
  const board=await route.request(task?.cmd||{op:'view'});
  if(!started||hero!==P||kdBazRoute().id!==route.id)throw Error('Pazar bağlantısı değişti. Yenile.');
  kdBazBoard={...board,route:route.id};
  kdBazNext=0;
  if(task){
   const a=task.cmd,r=board.result;
   if(!r||board.last!==a.key)throw Error('İşlem yanıtı bekleniyor.');
   if(r.error){
    if(a.op==='buy')P.gold+=a.price;
    if(a.op==='sell')kdBazGive(a.cargo,true)
   }else{
    if(r.cargo)kdBazGive(r.cargo,false);
    if(a.op==='collect'&&Number.isSafeInteger(r.amount)&&r.amount>0)P.gold+=r.amount
   }
   if(a.pack&&!r.pack)P.mats.pazar++;
   delete P.bazPending;kdBazSave();refreshWins();
   if(r.error)throw Error(r.error);
   log(({sell:'İlan açıldı.',buy:'Eşya çantana geldi.',cancel:'Eşya geri alındı.',collect:'Kazanç tahsil edildi.'})[a.op],'#ffda83')
  }
 }finally{kdBazBusy=false}
}
function kdBazOpen(tab='browse',stall=0){
 if(!started||dead)return;
 kdBazWin?.close();
 const d=document.createElement('dialog');kdBazWin=d;d.id='kdBaz';
 d.innerHTML=`<style>
 #kdBaz{width:min(610px,93vw);max-height:86vh;margin:auto;padding:12px;color:#f6ebd2;background:linear-gradient(120deg,#28221d,#110f10 70%);border:1px solid #a88752;box-shadow:0 5px 30px #000c,inset 0 0 0 3px #120e0b;font:13px/1.4 var(--k-t,Arial);overflow:auto;pointer-events:auto}
 #kdBaz::backdrop{background:#05040444}
 #kdBaz header,#kdBaz nav,#kdBaz article,#kdBaz .bar{display:flex;align-items:center;gap:7px;margin:4px 0;flex-wrap:wrap}
 #kdBaz header{justify-content:space-between;border-bottom:1px solid #755c38;padding:0 0 7px}
 #kdBaz b,#kdBaz strong{color:#ffdc90}#kdBaz strong{font: bold 18px Georgia}
 #kdBaz button,#kdBaz input,#kdBaz select{background:#171414;border:1px solid #6b543a;color:#f4e9d7;padding:6px;font:inherit;max-width:100%}
 #kdBaz button{cursor:pointer;background:linear-gradient(#423225,#221912)}
 #kdBaz button:hover,#kdBaz .active{color:#ffe09d;border-color:#e9b969;background:#56381e}
 #kdBaz small{display:block;color:#d4c1a5;font-size:12px}
 #kdBaz article{padding:6px 4px;border-bottom:1px solid #49392c}
 #kdBaz article div{flex:1;min-width:126px}
 #kdBaz .icon{display:inline-grid;place-items:center;width:40px;height:42px;position:relative;overflow:hidden;background:#100e0d;border:1px solid #765b3b}
 #kdBaz .icon img,#kdBaz .icon svg{max-width:100%;max-height:100%}
 #kdBaz .bag{display:grid;grid-template-columns:repeat(auto-fill,minmax(49px,1fr));gap:3px;max-height:185px;overflow:auto}
 #kdBaz .bag button{padding:2px;min-width:0}
 #kdBaz .target{border:1px dashed #ae8959;padding:10px;margin:8px 0;color:#efd6a6}
 #kdBaz .notice{color:#ffaa8c}#kdBaz input{user-select:text}#kdBaz input[type=number]{width:115px}
 </style><header><strong>Oyuncu Pazarı</strong><b></b><button aria-label="Kapat">×</button></header><nav></nav><small></small><p class="notice" role="status"></p><section></section>`;
 document.body.append(d);d.showModal();
 const root=d.querySelector('section'),nav=d.querySelector('nav'),note=d.querySelector('.notice');
 const make=(p,t,x)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;p.append(e);return e};
 const btn=(p,x,fn)=>{const e=make(p,'button',x);e.onclick=fn;return e};
 const field=(p,t,tip,val='')=>{const e=make(p,'input');e.type=t;e.ariaLabel=e.placeholder=tip;e.value=val;return e};
 const icon=(p,c)=>{const e=make(p,'span');e.className='icon';e.innerHTML=kdBazArt(c)};
 let query='',sort=0;
 d.querySelector('header button').onclick=()=>d.close();
 d.onclose=()=>{d.remove();if(kdBazWin===d)kdBazWin=null};
 d.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')d.close()});
 async function sync(cmd,ref){
  if(kdBazBusy){note.textContent='İşlem sürüyor.';return}
  note.textContent='Bekleniyor…';
  try{await kdBazSend(cmd,ref);if(!d.open)return;draw();note.textContent=cmd?'İşlem tamamlandı.':''}
  catch(e){if(!d.open)return;root.replaceChildren();note.textContent=e.message;btn(root,'Yenile ve devam et',()=>sync())}
 }
 function draw(){
  const b=kdBazBoard,live=b.list.filter(l=>!l.closed),own=live.find(l=>l.mine);
  d.querySelector('header b').textContent=fmt(P.gold)+' akçe';
  d.querySelector('small').textContent=(b.route.startsWith('local-')?'Yerel pazar · Aynı tarayıcı profilindeki karakterler':'Geliştirme odası · Ortak pazar')+' · '+live.length+' ilan';
  root.replaceChildren();nav.replaceChildren();note.textContent='';
  for(const [key,label] of [['browse','Pazar'],['sell','Tezgâh kur'],['own','Tezgâhım'],['cash','Kazanç']]){
   const a=btn(nav,label,()=>{tab=key;stall=0;draw()});if(key===tab)a.className='active'
  }
  btn(nav,'Yenile',()=>sync());
  if(tab==='cash'){
   make(root,'p','Tahsil edilebilir kazanç · '+fmt(b.cash)+' akçe');
   if(b.cash)btn(root,'Akçeyi çantaya aktar',()=>sync({op:'collect'}));return
  }
  if(tab==='sell'){
   if(!own)make(root,'p','Yelkor meydanında ilk ilan için 1 Pazar Paketi gerekir. Tüccar → Pazar Paketi. Çantanda '+(P.mats.pazar||0)+' paket var.');
   else make(root,'p',own.title+' · Yeni ilan aynı tezgâha eklenir.');
   const bar=make(root,'div');bar.className='bar';
   const title=field(bar,'text','Tezgâh adı',own?.title||P.name+' Pazarı');title.maxLength=24;title.disabled=!!own;
   const hours=make(bar,'select');hours.ariaLabel='Süre';
   for(const h of [6,12,24,48,72])hours.add(new Option(h+' saat',h,false,h===24));
   hours.hidden=!!own;
   make(root,'b','Çantam');
   const bag=make(root,'div');bag.className='bag';
   const target=make(root,'div','Satmak istediğin eşyayı buraya sürükle veya üzerine tıkla.');target.className='target';
   const form=make(root,'div');form.className='bar';
   const entries=[...P.inv.map(it=>({it,qty:1})),...kdStacks().filter(s=>s.count>0&&s.group!=='beast').map(s=>({id:s.id,qty:s.count}))].filter(kdBazValid);
   let dragging;
   function choose(c){
    target.replaceChildren();form.replaceChildren();icon(target,c);make(target,'b',kdBazLabel(c));
    const copy=structuredClone(c);
    const qty=field(form,'number','Adet',1);qty.min=1;qty.max=c.qty;qty.hidden=!!c.it;
    const price=field(form,'number','Toplam akçe');price.min=1;price.max=1e9;
    btn(form,'İlanı aç',()=>{
     const n=+qty.value,v=+price.value;
     if(!Number.isSafeInteger(v)||v<1||v>1e9||!Number.isInteger(n)||n<1||n>c.qty){note.textContent='Geçerli adet ve toplam fiyat gir.';return}
     const cargo={...copy,qty:n};
     const cmd={op:'sell',cargo,price:v,title:title.value.trim(),hours:+hours.value};
     confirmSale(kdBazLabel(cargo)+' · '+fmt(v)+' akçe'+(own?'':' · 1 paket'),()=>sync(cmd,c.it))
    })
   }
   for(const c of entries){
    const el=btn(bag,'',()=>choose(c));icon(el,c);el.ariaLabel=el.title=kdBazLabel(c);el.draggable=true;
    el.ondragstart=e=>{dragging=c;e.dataTransfer.setData('text/plain',el.title)};el.ondragend=()=>dragging=null
   }
   target.ondragover=e=>e.preventDefault();target.ondrop=e=>{e.preventDefault();if(dragging)choose(dragging)};
   if(!entries.length)make(root,'p','Çantanda satışa uygun eşya yok.');return
  }
  const bar=make(root,'div');bar.className='bar';
  const search=field(bar,'search','Eşya veya satıcı ara',query),order=make(bar,'select');
  for(const t of ['En yeni','Ucuzdan pahalıya','Pahalıdan ucuza','Birim fiyat'])order.add(new Option(t));
  order.selectedIndex=sort;
  const list=make(root,'div');
  function rows(){
   query=search.value;sort=order.selectedIndex;list.replaceChildren();
   const filtered=b.list.filter(l=>(tab==='own'?l.mine:!l.closed&&(!stall||stall===l.stall))&&kdBazValid(l.cargo)&&[l.name,l.title,kdBazLabel(l.cargo)].join(' ').toLocaleLowerCase('tr').includes(query.toLocaleLowerCase('tr')));
   filtered.sort((a,z)=>[z.id-a.id,a.price-z.price,z.price-a.price,a.price/a.cargo.qty-z.price/z.cargo.qty][sort]);
   if(!filtered.length)make(list,'p',tab==='own'?'İlanın yok. Süresi dolan eşyalar burada geri alınır.':'Uygun ilan yok. İlk tezgâhı sen kurabilirsin.');
   for(const l of filtered){
    const row=make(list,'article');icon(row,l.cargo);
    const info=make(row,'div');make(info,'b',kdBazLabel(l.cargo));
    if(l.cargo.it){
     const i=l.cargo.it,stats=[KD_CLS_TR[i.gearClass]||'Tüm sınıflar','Sv. '+(KD_TIER_LV[i.tier]||1)];
     for(const bonus of i.b||[])if(bonus&&typeof bonus.k==='string'&&Number.isFinite(bonus.v))stats.push(bText(bonus));
     make(info,'small',stats.join(' · '))
    }
    make(info,'small',l.name+' · '+l.title+' · '+(l.closed?'Süresi doldu':Math.ceil((l.end-b.now)/60000)+' dk'));
    make(row,'b',fmt(l.price)+' akçe');
    if(l.cargo.qty>1)make(info,'small','Birim '+(l.price/l.cargo.qty).toLocaleString('tr-TR')+' akçe');
    btn(row,l.mine?'Geri al':'Satın al',()=>confirmSale(kdBazLabel(l.cargo)+' · '+fmt(l.price)+' akçe',()=>sync({op:l.mine?'cancel':'buy',id:l.id,price:l.price})))
   }
  }
  search.oninput=order.onchange=rows;rows()
 }
 function confirmSale(label,fn){
  root.replaceChildren();make(root,'p',label);btn(root,'Onayla',fn);btn(root,'Vazgeç',draw)
 }
 sync()
}
document.addEventListener('click',e=>{if(e.target.closest?.('[data-bazaar]'))kdBazOpen()});
// One shared, vertex-coloured mesh for all stalls. No per-stall light or collider.
const kdBazModels=new Map();
let kdBazTemplate,kdBazNext=0,kdBazFetching=false,kdBazScope='';
function kdBazModel(){
 if(kdBazTemplate)return kdBazTemplate.clone();
 const pos=[],norm=[],rgb=[];
 function box(x,y,z,w,h,d,color,tilt=0){
  const g=new THREE.BoxGeometry(w,h,d).toNonIndexed();g.rotateX(tilt);g.translate(x,y,z);
  const c=new THREE.Color(color);
  pos.push(...g.attributes.position.array);norm.push(...g.attributes.normal.array);
  for(let j=0;j<g.attributes.position.count;j++)rgb.push(c.r,c.g,c.b);
  g.dispose()
 }
 for(const x of [-.89,.89]){
  box(x,.93,0,.09,1.86,.09,0x542a1a);
  box(x,1.85,0,.14,.12,.15,0xce9647);
  for(const z of [-.31,.31])box(x,.37,z,.11,.74,.11,0x48281e)
 }
 box(0,.73,0,2,.1,.91,0x865236);box(0,.48,.36,1.86,.42,.05,0x651e23);
 box(0,.28,.36,1.9,.04,.07,0xc0934d);
 for(let j=-3;j<=3;j++){
  const x=j*.3,c=j%2?0x81222a:0xb04132;
  for(const sign of [-1,1])box(x,1.72,.32*sign,.3,.052,.74,c,.45*sign);
  box(x,1.51,.65,.294,.17,.05,c);box(x,1.43,.65,.29,.028,.055,0xdcb465)
 }
 for(let j=-2;j<=2;j++)box(j*.3,.86,0,.25,.16,.33,j%2?0xa58555:0x345758);
 const g=new THREE.BufferGeometry();
 for(const [key,a] of [['position',pos],['normal',norm],['color',rgb]])g.setAttribute(key,new THREE.Float32BufferAttribute(a,3));
 kdBazTemplate=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.89}));
 return kdBazTemplate.clone()
}
function kdBazClear(){
 for(const v of kdBazModels.values()){v.obj.removeFromParent();v.el.remove()}
 kdBazModels.clear()
}
function kdBazPlace(board){
 const seen=new Set();
 for(const l of board.list){
  if(l.closed||seen.has(l.stall))continue;
  seen.add(l.stall);
  if(kdBazModels.has(l.stall))continue;
  const obj=kdBazModel(),el=document.createElement('button');
  obj.position.set(l.x,gY(l.x,l.z),l.z);obj.rotation.y=Math.atan2(VILLAGE.x-l.x,VILLAGE.z-l.z);
  scene.add(obj);el.textContent=l.title;el.title=l.name+' · Tezgâhı incele';
  el.style.cssText='position:fixed;top:0;left:0;z-index:8;pointer-events:auto;color:#ffe09b;background:#160e0bde;border:1px solid #997347;padding:3px 7px;font:bold 12px Arial;cursor:pointer;text-shadow:1px 1px #000';
  el.onclick=()=>kdBazOpen('browse',l.stall);document.getElementById('hud').append(el);
  kdBazModels.set(l.stall,{el,obj,pt:new THREE.Vector3()})
 }
 for(const [key,v] of kdBazModels)if(!seen.has(key)){v.obj.removeFromParent();v.el.remove();kdBazModels.delete(key)}
}
function kdBazTick(t){
 const near=Math.hypot(P.x-VILLAGE.x,P.z-VILLAGE.z)<52&&!DGS.on;
 if(!near){if(kdBazModels.size)kdBazClear();return}
 if(!kdBazFetching&&!kdBazBusy&&t>kdBazNext){
  const hero=P,route=kdBazRoute(true);
  if(route.id!==kdBazScope){kdBazClear();kdBazScope=route.id}
  kdBazNext=t+5500;
  if(route.id){
   kdBazFetching=true;
   route.request({op:'view'}).then(board=>{
    if(started&&P===hero&&kdBazRoute(true).id===route.id&&!kdBazBusy&&t+5500===kdBazNext)kdBazPlace(board)
   }).catch(()=>kdBazClear()).finally(()=>kdBazFetching=false)
  }
 }
 for(const {obj,pt,el} of kdBazModels.values()){
  pt.copy(obj.position);pt.y+=2.15;pt.project(camera);
  el.hidden=pt.z>1||pt.z< -1||Math.abs(pt.x)>1||Math.abs(pt.y)>1||camera.position.distanceToSquared(obj.position)>900;
  if(!el.hidden)el.style.transform='translate('+Math.round((pt.x+1)*innerWidth*.5)+'px,'+Math.round((1-pt.y)*innerHeight*.5)+'px) translate(-50%,-100%)'
 }
}
