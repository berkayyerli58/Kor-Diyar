/* Kor Diyar — class-bound equipment definitions. Registration is the single
 source for the model, name, icon and automatic merchant stock. */
const KD_GEAR_MODELS=Object.freeze([
 {cls:'war',type:'zirh',tier:0,name:'Bronz Muhafız Zırhı',icon:'war_armor_lv01.png',model:'assets/armor/war_armor_lv01.glb',price:240,headMin:1.365},
 {cls:'mag',type:'zirh',tier:0,name:'Kara Çırak Zırhı',icon:'mag_armor_lv01.png',model:'assets/armor/mag_armor_lv01.glb',price:240,headMin:1.61},
 {cls:'spi',type:'zirh',tier:0,name:'Ay Işığı Zırhı',icon:'spi_armor_lv01.png',model:'assets/armor/spi_armor_lv01.glb',price:240,headMin:1.39},
 {cls:'war',type:'silah',tier:0,name:'Demir Kılıç',icon:'war_sword_lv01.png',model:'assets/models/war_sword_lv01.glb',price:300},
 {cls:'mag',type:'silah',tier:0,name:'Çırak Asası',icon:'mag_staff_lv01.png',model:'assets/models/wpn_staff.json',price:300},
 {cls:'spi',type:'silah',tier:0,name:'Ay Çanı',icon:'spi_bell.svg',price:300},
 {cls:'war',type:'zirh',tier:1,name:'Çelik Akıncı Zırhı',icon:'war_zirh_t1.webp',model:'assets/armor/war_armor_t1.glb',price:1400,headMin:1.365,glove:0x3a2a1e},
 {cls:'war',type:'zirh',tier:2,name:'Kızıl Alp Zırhı',icon:'war_zirh_t2.webp',model:'assets/armor/war_armor_t2.glb',price:5200,headMin:1.365,glove:0x231a18},
 {cls:'war',type:'zirh',tier:3,name:'Ejder Muhafız Zırhı',icon:'war_zirh_t3.webp',model:'assets/armor/war_armor_t3.glb',price:17000,headMin:1.365,glove:0x1c1c20},
 {cls:'war',type:'silah',tier:1,name:'Akıncı Kılıcı',icon:'war_silah_t1.webp',model:'assets/silah/war_t1.glb',price:1500},
 {cls:'war',type:'silah',tier:2,name:'Kızıl Alp Palası',icon:'war_silah_t2.webp',model:'assets/silah/war_t2.glb',price:6000},
 {cls:'war',type:'silah',tier:3,name:'Ejder Rün Kılıcı',icon:'war_silah_t3.webp',model:'assets/silah/war_t3.glb',price:20000},
 {cls:'mag',type:'zirh',tier:1,name:'Gece Rünü Cübbesi',icon:'mag_zirh_t1.webp',model:'assets/armor/mag_armor_t1.glb',price:1400,headMin:1.61,glove:0x24222e},
 {cls:'mag',type:'zirh',tier:2,name:'Zümrüt Kuzgun Cübbesi',icon:'mag_zirh_t2.webp',model:'assets/armor/mag_armor_t2.glb',price:5200,headMin:1.61,glove:0x17201b},
 {cls:'mag',type:'zirh',tier:3,name:'Kor Güneşi Cübbesi',icon:'mag_zirh_t3.webp',model:'assets/armor/mag_armor_t3.glb',price:17000,headMin:1.61,glove:0x1f1112},
 {cls:'mag',type:'silah',tier:1,name:'Hilal Kristal Asa',icon:'mag_silah_t1.webp',model:'assets/silah/mag_t1.glb',price:1500},
 {cls:'mag',type:'silah',tier:2,name:'Zümrüt Pençe Asası',icon:'mag_silah_t2.webp',model:'assets/silah/mag_t2.glb',price:6000},
 {cls:'mag',type:'silah',tier:3,name:'Kor Güneşi Asası',icon:'mag_silah_t3.webp',model:'assets/silah/mag_t3.glb',price:20000},
 {cls:'spi',type:'zirh',tier:1,name:'Yeşim Lotus Zırhı',icon:'spi_zirh_t1.webp',model:'assets/armor/spi_armor_t1.glb',price:1400,headMin:1.39,glove:0xc9c4b4},
 {cls:'spi',type:'zirh',tier:2,name:'Mor Hilal Zırhı',icon:'spi_zirh_t2.webp',model:'assets/armor/spi_armor_t2.glb',price:5200,headMin:1.39,glove:0x37325a},
 {cls:'spi',type:'zirh',tier:3,name:'Altın Kanat Zırhı',icon:'spi_zirh_t3.webp',model:'assets/armor/spi_armor_t3.glb',price:17000,headMin:1.39,glove:0xcfc19f},
 {cls:'spi',type:'silah',tier:1,name:'Yeşim Lotus Çanı',icon:'spi_silah_t1.webp',model:'assets/silah/spi_t1.glb',price:1500},
 {cls:'spi',type:'silah',tier:2,name:'Mor Hilal Çanı',icon:'spi_silah_t2.webp',model:'assets/silah/spi_t2.glb',price:6000},
 {cls:'spi',type:'silah',tier:3,name:'Altın Kanat Çanı',icon:'spi_silah_t3.webp',model:'assets/silah/spi_t3.glb',price:20000}
]);
function kdGearDefinition(it,c=P.cls){if(!it)return null;return KD_GEAR_MODELS.find(d=>d.cls===(it.gearClass||c)&&d.type===it.type&&d.tier===it.tier)||null}
function kdGearName(it,c=P.cls){return kdGearDefinition(it,c)?.name||TYPES[it.type].tiers[it.tier]}
function kdGearAllowed(it,c=P.cls,lvl=P.lvl){return !it||(it.type==='kanat'||(lvl??1)>=(it.tier|0)*7+1||!['silah','zirh','kask','kalkan','kolye','bilezik','ayak'].includes(it.type))&&(!it.gearClass||it.gearClass===c)}
function kdTagClassGear(p){for(const it of [...Object.values(p.eq||{}),...(p.inv||[]),...(p.depot||[])])if(it&&!it.gearClass&&kdGearDefinition(it,p.cls))it.gearClass=p.cls;}
function kdGearArt(name){return '<img src="assets/ui/'+name+'" alt="" draggable="false" style="width:100%;height:100%;object-fit:contain;pointer-events:none">'}
/* Kor Diyar — özgün eşya ikonları, görsel çanta ve NPC marketi. */
const kdPotIcons={hp_m:1,hp_l:2,mp_s:3,mp_l:4,swift:5,fury:6,iron:7,wis:8,luckg:9,hunt:10,ward:11,town:12,tele:13};
const kdMatIcons={change:31,add:31,protect:32,luck:32,upstone:33,claw:34,hide:35,bone:34,shade:30,frost:30};
const kdGearIcons={silah:[18,36,19,37,38],zirh:[39,40,24,41,41],kask:[42,25,43,43,43],ayak:[44,45,26,26,26],kolye:[46,46,27,47,47],kalkan:[29,29,29,29,29],yuzuk:[28,28,28,28,28]};
function kdSprite(n){n=Number.isInteger(n)&&n>=0&&n<52?n:30;const second=n>=36,m=second?4:6,i=second?n-36:n,c=i%m,r=Math.floor(i/m);return '<span class="kd-icon'+(second?' kd-icon2':'')+'" aria-hidden="true" style="--kx:'+c*100/(m-1)+'%;--ky:'+r*100/(m-1)+'%;display:block;background-image:url(assets/ui/items-atlas'+(second?'2':'')+'.webp);background-size:'+m*100+'% '+m*100+'%;background-position:var(--kx) var(--ky);background-repeat:no-repeat"></span>'}
function kdItemIcon(it){if(['kask','kalkan','kolye','bilezik','ayak'].includes(it.type))return kdGearArt('ic_'+it.type+'_t'+Math.max(0,Math.min(3,it.tier|0))+'.webp');const model=kdGearDefinition(it);if(model?.icon)return kdGearArt(model.icon);if(it.type==='silah'&&(it.gearClass||P.cls)==='spi')return kdGearArt('spi_bell.svg');if(it.type==='kanat')return '<img src="assets/meshy/wing_icon_'+it.tier+'.png" alt="" draggable="false" style="width:100%;height:100%;object-fit:contain;pointer-events:none">';if(it.type==='silah'&&P.cls==='spi')return '<img src="assets/ui/spi_bell.svg" alt="" draggable="false" style="width:100%;height:100%;object-fit:contain;pointer-events:none">';if(it.type==='silah'&&kdIsBowClass()&&it.tier===0)return '<img src="assets/ui/asn_bow_lv01.png" alt="" draggable="false" style="width:100%;height:100%;object-fit:contain;pointer-events:none">';const icons=kdGearIcons[it.type];if(icons)return kdSprite(icons[it.tier]??icons[0]);return '<span class="kd-type-mark">'+esc(({eldiven:'EL',kupe:'KÜ',kemer:'KE',pelerin:'PE'})[it.type]||'EŞ')+'</span>'}
function kdMatIcon(id){const m=MATDEF[id]||{};if(m.gem)return kdGemArt(kdGemOf(id));if(m.img)return kdGearArt(m.img);return kdSprite(m.pot?kdPotIcons[m.pot]??0:m.chest?17:m.grand?33:m.book!==undefined?14:m.scroll?13:kdMatIcons[id]??30)}
function kdCryIcon(id){return kdSprite(({fire:48,ice:49,bolt:50,earth:51,soul:31,shadow:30})[id.split('_')[0]]??30)}
function kdRewardIcon(d){return d.kind==='item'?kdItemIcon(d.it):d.kind==='pot'?kdSprite(0):d.kind==='cry'?kdCryIcon(d.id):kdMatIcon(d.id)}
for(const [k,n] of Object.entries({hp_m:'Can İksiri (Orta)',hp_l:'Can İksiri (Büyük)',mp_s:'SP İksiri (Küçük)',mp_l:'SP İksiri (Büyük)'})){POT_DEF[k].n=n;MATDEF['pot_'+k].n=n}
let kdBagTab='all',kdSelected=null,kdShopTab='wings',kdShopQty=1;
const kdHp={id:'hp',name:'Can İksiri (Küçük)',desc:'Canın %35’ini yeniler. Kısayol çubuğuna sürüklenebilir.',color:'#ff8989',art:()=>kdSprite(0),action:'İç',group:'pot'};
function kdStacks(state=P){return [
 {...kdHp,count:state.pot||0},
 ...Object.entries(state.mats||{}).filter(([id,q])=>q>0&&MATDEF[id]).map(([id,count])=>{const m=MATDEF[id];return{id,count,name:m.n,desc:m.d,color:m.c,art:()=>kdMatIcon(id),action:m.act?m.act:m.chest?'Aç':m.grand?'Kullan':m.book!==undefined||m.scroll?'Oku':m.pot?'Kullan':'',group:m.group||(m.pot&&!POT_DEF[m.pot]?.scroll?'pot':'loot')}}),
 ...Object.entries(state.cry||{}).filter(([id,q])=>q>0&&CRY[id.split('_')[0]]).map(([id,count])=>({id:'cry:'+id,count,name:cryName(id),desc:'Simyacıda takılabilir veya birleştirilebilir.',color:CRY[id.split('_')[0]].c,art:()=>kdCryIcon(id),action:'',group:'loot'}))
 ].filter(x=>x.count>0)}
const kdTabs=(tabs,current,key)=>'<div class="kd-tabs">'+tabs.map(([id,n])=>'<button type="button" class="kd-tab '+(id===current?'on':'')+'" data-kd-'+key+'="'+id+'" aria-pressed="'+(id===current)+'">'+n+'</button>').join('')+'</div>';
function kdStackDetail(st){if(!st)return '<div class="kd-empty">Bir eşya seçerek açıklamasını görebilirsin.</div>';return '<div class="kd-detail"><div class="kd-tile">'+st.art()+'</div><div><b style="color:'+st.color+'">'+esc(st.name)+'</b><small>'+esc(st.desc||'')+' · '+fmt(st.count)+' adet</small></div>'+(st.action?'<button class="mb sm" '+(st.id==='hp'?'data-kd-hp-use':'data-use="'+esc(st.id)+'"')+'>'+st.action+'</button>':'')+(typeof kdGemOf==='function'&&kdGemOf(st.id)?.p<4&&st.count>=3?'<button class="mb sm" data-kd-gem-merge="'+st.id+'">3’ünü birleştir</button>':'')+'</div>'}
const KD_PAGE_SIZE=48;let kdBagPage=0;
function kdHotDrink(id){return id==='hp'||typeof id==='string'&&!!(MATDEF[id]?.mount||MATDEF[id]?.pet)||(typeof id==='string'&&id.startsWith('pot_')&&!!POT_DEF[id.slice(4)]&&!POT_DEF[id.slice(4)].scroll)}
function kdBagEntries(){return [...(kdBagTab==='all'||kdBagTab==='gear'?P.inv.map((it,i)=>({it,i})):[]),...(kdBagTab==='gear'?[]:kdStacks().filter(st=>kdBagTab==='all'||st.group===kdBagTab).map(st=>({st})))];}
function kdUpdateBagDetail(){
 const it=typeof getSel==='function'?getSel():null,st=kdStacks().find(x=>x.id===kdSelected);
 $('#mats').innerHTML=st?kdStackDetail(st):it?'<div class="kd-detail"><div class="kd-tile">'+kdItemIcon(it)+'</div><div><b>'+esc(itemName(it))+'</b><small>'+esc(TYPES[it.type].sl)+' +'+fmt(itemStat(it))+' · '+esc(rarOf(it).n)+'</small></div>'+(['silah','zirh'].includes(it.type)?'<div class="kd-yuva">'+[0,1,2].map(j=>{const g=kdGemOf(it.s?.[j]);return g?'<button type="button" data-kd-gem-out="'+j+'" title="'+esc(kdGemName(g))+': '+esc(kdGemEffect(g))+' · Tıkla: sök">'+kdGemArt(g)+'</button>':'<i title="Boş taş yuvası"></i>'}).join('')+'</div>':'')+'</div>':'';
 const actions=$('#invAct');if(actions.querySelectorAll)for(const b of actions.querySelectorAll('button'))b.disabled=!it;
}
function kdSelectVisual(){if(typeof document.querySelectorAll==='function')for(const el of document.querySelectorAll('#wInv [data-eq],#wInv [data-i],#wInv [data-kd-stack]')){const d=el.dataset;el.classList.toggle('sel',d.eq?isSel('eq',d.eq):d.i!==undefined?isSel('inv',+d.i):false);el.classList.toggle('on',d.kdStack===kdSelected&&!!kdSelected)}kdUpdateBagDetail()}
const KD_EQUIP_LABEL={silah:'Silah',zirh:'Zırh',kask:'Miğfer',ayak:'Ayakkabı',bilezik:'Bilezik',kolye:'Kolye',kalkan:'Kalkan',eldiven:'Eldiven',kupe:'Küpe',yuzuk:'Yüzük',kemer:'Kemer',kanat:'Kanat'};
// Yuvalar vücuttaki yerlerinde durur; ince çizgiler yanlardaki yuvaları ait oldukları noktaya bağlar.
const KD_EQ_LINES='<svg class="kd-eq-cizgi" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M26 20H35L43.5 24M74 20H65L52 23M26 54H33L38 53M74 54H67L62 53M26 86H31L37.5 50"/></svg>';
function kdEquipCabinet(){const on=typeof pet!=='undefined'&&pet&&PETS[pet.id]?.tur?pet:null;return '<div class="kd-eq-grid kd-eq-beden"><img class="kd-eq-siluet" src="assets/ui/siluet_'+(['war','mag','spi'].includes(P.cls)?P.cls:'war')+'.webp" alt="" draggable="false">'+KD_EQ_LINES+SLOTS.map(slot=>{
 const it=P.eq[slot],name=KD_EQUIP_LABEL[slot]||TYPES[slot].n||slot;return '<button type="button" class="kd-eq-cell '+(it?'kd-equipped ':'')+(typeof isSel==='function'&&isSel('eq',slot)?'sel':'')+'" data-eq="'+slot+'" draggable="'+!!it+'" aria-label="'+esc(name+(it?': '+itemName(it):' yuvası boş'))+'"><span class="kd-eq-icon">'+(it?kdItemIcon(it)+(it.plus?'<span class="kd-count">+'+it.plus+'</span>':''):'<span class="kd-ghost">'+kdItemIcon({type:slot,tier:slot==='kanat'?0:1,plus:0,b:[],gearClass:P.cls})+'</span>')+'</span></button>'}).join('')+
 '<button type="button" class="kd-eq-cell kd-eq-pet '+(on?'kd-equipped':'')+'" data-w="wPet" title="Pet (P)" aria-label="Pet penceresi"><span class="kd-eq-icon">'+(on?kdGearArt('ic_pet_'+on.id+'.webp')+'<span class="kd-count">'+on.lvl+'</span>':'<span class="kd-ghost">'+kdGearArt('ic_pet_tilki.webp')+'</span>')+'</span></button></div>'}
renderInv=function(){
 const bd=$('#wInv .bd'),eq=$('#eqs'),grid=$('#grid');let nav=$('#kdBagNav');if(!nav){nav=document.createElement('div');nav.id='kdBagNav';grid.before(nav)}
 // Keep equipped slots independent from the bag grid.
 eq.innerHTML=kdEquipCabinet();
 const list=kdBagEntries(),pages=Math.max(kdBagTab==='all'||kdBagTab==='gear'?4:1,Math.ceil(list.length/KD_PAGE_SIZE));
 kdBagPage=Math.min(kdBagPage,pages-1);
 nav.innerHTML='<div class="kd-bag-head"><b>Çanta</b><span>'+P.inv.length+'/'+INV_N+' ekipman</span></div>'+kdTabs([['all','Tümü'],['gear','Ekipman'],['pot','İksir'],['loot','Malzeme'],['beast','Binek · Pet']],kdBagTab,'bag')+'<div class="kd-page-tabs">'+Array.from({length:pages},(_,i)=>'<button class="kd-tab '+(kdBagPage===i?'on':'')+'" data-kd-page="'+i+'" aria-pressed="'+(kdBagPage===i)+'">'+(i+1)+'</button>').join('')+'</div>';
 grid.innerHTML=Array.from({length:KD_PAGE_SIZE},(_,j)=>{const e=list[kdBagPage*KD_PAGE_SIZE+j];if(!e)return '<div class="kd-bag-cell kd-blank" aria-hidden="true"></div>';
 if(e.it){const it=e.it;return '<button class="slot kd-bag-cell '+(typeof isSel==='function'&&isSel('inv',e.i)?'sel':'')+'" data-i="'+e.i+'" draggable="true" aria-label="'+esc(itemName(it))+'">'+kdItemIcon(it)+(it.plus?'<span class="kd-count">+'+it.plus+'</span>':'')+'</button>'}
 const st=e.st;return '<button class="kd-bag-cell kd-tile '+(kdSelected===st.id?'on':'')+'" data-kd-stack="'+esc(st.id)+'" draggable="'+kdHotDrink(st.id)+'" aria-label="'+esc(st.name)+' · '+fmt(st.count)+'">'+st.art()+(st.group==='beast'?'':'<span class="kd-count">'+fmt(st.count)+'</span>')+'</button>'}).join('');
 $('#kdBagMoney').innerHTML='<span class="kd-coin" aria-hidden="true">✦</span><span>Akçe</span><b>'+fmt(P.gold)+'</b>';
 if(kdSelected&&!kdStacks().some(x=>x.id===kdSelected))kdSelected=null;kdUpdateBagDetail();
};
let kdGearDrag=null;
function kdEquipDrop(it,slot){
 if(!it||dead||!kdGearAllowed(it)||it.type!==slot||!SLOTS.includes(slot))return false;
 const i=P.inv.indexOf(it);if(i<0)return false;
 sel={src:'inv',i};equipSel();return P.eq[slot]===it;
}
document.addEventListener('dragstart',e=>{const el=e.target.closest('#wInv [data-i],#wInv [data-eq]');if(!el)return;const d=el.dataset,it=d.eq?P.eq[d.eq]:P.inv[+d.i];if(!it)return;kdGearDrag={it,slot:d.eq||null};e.dataTransfer.setData('application/x-kor-equipment',it.type);e.dataTransfer.setData('text/plain','Kor Diyar ekipman');e.dataTransfer.effectAllowed='move'});
document.addEventListener('dragover',e=>{if(!kdGearDrag)return;const el=e.target.closest('#wInv [data-eq]'),bag=e.target.closest('#wInv #grid');if(el&&!kdGearDrag.slot&&el.dataset.eq===kdGearDrag.it.type||bag&&kdGearDrag.slot){e.preventDefault();e.dataTransfer.dropEffect='move';if(el)el.classList.add('kd-eq-drop')}});
document.addEventListener('dragleave',e=>{const el=e.target.closest('#wInv [data-eq]');if(el&&!el.contains(e.relatedTarget))el.classList.remove('kd-eq-drop')});
document.addEventListener('drop',e=>{if(!kdGearDrag)return;const el=e.target.closest('#wInv [data-eq]'),bag=e.target.closest('#wInv #grid'),d=kdGearDrag;kdGearDrag=null;if(el){el.classList.remove('kd-eq-drop');if(!d.slot&&el.dataset.eq===d.it.type){e.preventDefault();kdEquipDrop(d.it,el.dataset.eq)}}else if(bag&&d.slot&&P.eq[d.slot]===d.it&&!dead){e.preventDefault();sel={src:'eq',slot:d.slot};equipSel()}});
document.addEventListener('dragend',()=>{kdGearDrag=null;if(document.querySelectorAll)for(const el of document.querySelectorAll('.kd-eq-drop'))el.classList.remove('kd-eq-drop')});
const KD_KEYS=['1','2','3','4','5','6','7','8','Q'];
function kdValidQuick(a){return !!a&&(a.kind==='skill'&&Number.isInteger(a.id)&&a.id>=0&&a.id<8||a.kind==='pot'&&kdHotDrink(a.id))}
function kdQuickSlots(){
 if(!Array.isArray(P.quickSlots))P.quickSlots=KD_KEYS.map((_,i)=>i<5?{kind:'skill',id:i}:i===8?{kind:'pot',id:'hp'}:null);
 if(P.quickSlots.length!==KD_KEYS.length||P.quickSlots.some(a=>a!==null&&!kdValidQuick(a)))P.quickSlots=KD_KEYS.map((_,i)=>kdValidQuick(P.quickSlots[i])?P.quickSlots[i]:null);
 if(!P.kdAuraQuick){if(!P.quickSlots.some(a=>a?.kind==='skill'&&a.id===4)){const i=P.quickSlots.findIndex((a,i)=>i<8&&a===null);if(i>=0)P.quickSlots[i]={kind:'skill',id:4}}P.kdAuraQuick=1}
 return P.quickSlots;
}
function kdQuickCount(id){return id==='hp'?P.pot||0:P.mats[id]||0}
function kdQuickAssign(index,a,from=null){
 if(!Number.isInteger(index)||index<0||index>=KD_KEYS.length||a!==null&&!kdValidQuick(a))return false;
 const q=kdQuickSlots();
 if(from!==null){if(!Number.isInteger(from)||from<0||from>=q.length||!q[from]||from===index)return false;const old=q[index];q[index]=q[from];q[from]=old}
 else q[index]=a?{kind:a.kind,id:a.id}:null;
 save();renderHot();return true
}
function kdQuickUse(index){
 if(!started||dead)return false;const a=kdQuickSlots()[index];if(!a)return false;
 if(a.kind==='skill'){skill(a.id);return true}
 if(!kdQuickCount(a.id)){log('Bu eşya çantanda yok.','#ff8a70');return false}
 return a.id==='hp'?potion():a.id.startsWith('pot_')?usePot(a.id.slice(4)):(useMat(a.id),true);
}
function kdRenderQuick(){
 const skills=SKILLS(),q=kdQuickSlots();
 $('#kslots').innerHTML='<div class="k-slot basic" data-sk="b" title="Normal saldırı"><i class="sk-ic" style="'+icoPos('basic')+'"></i><b class="k-key">Boşluk</b><s class="k-cd"></s></div>'+q.map((a,i)=>{
 const s=a?.kind==='skill'?skills[a.id]:null,pot=a?.kind==='pot',lock=a?.kind==='skill'&&(!s||!skOpen(a.id)),name=pot?(a.id==='hp'?kdHp.name:MATDEF[a.id]?.n):s?.n,rank=s?skLv(a.id):0;
 const art=pot?(a.id==='hp'?kdSprite(0):kdMatIcon(a.id)):s?'<i class="sk-ic" style="'+icoPos(s.ic,46,rank)+'"></i>':'';
 return '<div class="k-slot kd-quick '+(lock?'lock ':'')+(pot?'kd-quick-pot':'')+kdRankClass(rank)+'" data-qslot="'+i+'" draggable="'+!!a+'" role="button" tabindex="0" title="'+esc(name||'Boş kısayol')+' · Sürükleyerek değiştir, sağ tıkla kaldır">'+art+kdRankBadge(rank)+'<b class="k-key">'+KD_KEYS[i]+'</b><s class="k-cd"></s><u class="k-cdt"></u><u class="k-cnt">'+(pot?fmt(kdQuickCount(a.id)):'')+'</u></div>'}).join('');
}
function kdTickQuick(){
 const els=$('#kslots').children;if(els[0])els[0].style.setProperty('--cd',atkCd>0?atkCd/atkInterval()*100:0);
 kdQuickSlots().forEach((a,i)=>{const el=els[i+1];if(!el)return;const pot=a?.kind==='pot',s=a?.kind==='skill'?SKILLS()[a.id]:null;const cd=s?Math.max(0,cds[a.id]||0):pot?Math.max(0,potCd,pcd2):0;
 el.style.setProperty('--cd',Math.max(0,Math.min(100,100*cd/(s?Math.max(.1,skStat(a.id).cd):1))));
 el.querySelector('.k-cdt').textContent=cd?(cd>=1?Math.ceil(cd):cd.toFixed(1)):'';
 el.querySelector('.k-cnt').textContent=pot?fmt(kdQuickCount(a.id)):'';
 el.classList.toggle('nomp',!!s&&skOpen(a.id)&&P.mp<skStat(a.id).mp);
 el.classList.toggle('kd-empty-pot',!!pot&&!kdQuickCount(a.id))});
}
let kdDragQuick=null;
document.addEventListener('dragstart',e=>{const el=e.target.closest('[data-kd-skill],[data-kd-stack],[data-qslot]');if(!el)return;const d=el.dataset;
 let a=null,from=null;if(d.kdSkill!==undefined&&skOpen(+d.kdSkill))a={kind:'skill',id:+d.kdSkill};else if(d.kdStack&&kdHotDrink(d.kdStack))a={kind:'pot',id:d.kdStack};else if(d.qslot!==undefined){from=+d.qslot;a=kdQuickSlots()[from]}
 if(!kdValidQuick(a)){e.preventDefault();return}kdDragQuick={a,from};e.dataTransfer.setData('application/x-kor-quick',JSON.stringify(kdDragQuick));e.dataTransfer.setData('text/plain','Kor Diyar kısayol');e.dataTransfer.effectAllowed=from===null?'copy':'move';
});
document.addEventListener('dragover',e=>{const el=e.target.closest('[data-qslot]');if(!el||!kdDragQuick)return;e.preventDefault();el.classList.add('kd-drop-active');e.dataTransfer.dropEffect=kdDragQuick.from===null?'copy':'move'});
document.addEventListener('dragleave',e=>{const el=e.target.closest('[data-qslot]');if(el&&!el.contains(e.relatedTarget))el.classList.remove('kd-drop-active')});
document.addEventListener('drop',e=>{const el=e.target.closest('[data-qslot]');if(!el||!kdDragQuick)return;e.preventDefault();e.stopPropagation();const d=kdDragQuick;kdDragQuick=null;kdQuickAssign(+el.dataset.qslot,d.a,d.from)});
document.addEventListener('dragend',()=>{kdDragQuick=null;if(document.querySelectorAll)for(const el of document.querySelectorAll('.kd-drop-active'))el.classList.remove('kd-drop-active')});
document.addEventListener('contextmenu',e=>{const el=e.target.closest('[data-qslot]');if(el){e.preventDefault();kdQuickAssign(+el.dataset.qslot,null)}});
document.addEventListener('dblclick',e=>{const el=e.target.closest('[data-kd-stack]');if(!el||e.button!==0)return;const id=el.dataset.kdStack,st=kdStacks().find(x=>x.id===id);if(!st?.action)return;if(id==='hp')potion();else useMat(id)});
function kdCatalog(){
 const pot=[],scroll=[],gear=[];
 // Keep both buying and display scoped to the active vendor.
 const types=SHOPF==='w'?['silah']:SHOPF==='a'?SLOTS.filter(t=>!['silah','kanat','pelerin'].includes(t)):[];
 for(const type of types){const T=TYPES[type];if(!T)continue;const entries=new Map(SHOPW.map(x=>[x.t,x]));
  for(const d of KD_GEAR_MODELS.filter(d=>d.cls===P.cls&&d.type===type))if(!entries.has(d.tier))entries.set(d.tier,{t:d.tier,price:d.price});
  for(const {t,price} of [...entries.values()].sort((a,b)=>a.t-b.t)){if(t>=T.tiers.length)continue;const d=kdGearDefinition({type,tier:t}),tierPrice=d?.price??Math.max(40,Math.round(price*({silah:1,zirh:.8,kask:.55,ayak:.55,kolye:.65,kalkan:.6,bilezik:.7}[type]||.6)/10)*10);gear.push({sku:'gear:'+type+':'+t,name:d?.name||T.tiers[t],desc:'Seviye '+(t*7+1)+'+ · '+T.sl+' +'+(T.pct?'%':'')+T.base[t]+(d?' · '+({war:'Savaşçı',mag:'Kara Büyücü',spi:'Ay Işığı'}[d.cls]):''),color:'#e3d9be',price:tierPrice,art:()=>kdItemIcon({type,tier:t,gearClass:d?.cls}),type,t,gearClass:d?.cls})}}

 const wings=SHOPF?[]:KD_WING_TYPES.map((w,t)=>({sku:'wing:'+t,name:w.name,desc:'Kozmetik · Sv. 1 · Sırt kanadı',color:w.col,price:100,art:()=>kdItemIcon({type:'kanat',tier:t}),type:'kanat',t}));const mounts=SHOPF||typeof kdMountOwn!=='function'?[]:Object.entries(MOUNTS).map(([id,m])=>({sku:'mnt:'+id,name:'Binek Mührü: '+m.n,desc:'Sv. '+m.lvl+'+ · Hız +%'+m.spd,color:'#ffd27a',price:m.price,art:()=>kdMatIcon('mnt_'+id),mount:id,lvl:m.lvl}));return{pot,scroll,gear,wings,mounts};
}
function kdShopTabs(){return SHOPF?[['gear',SHOPF==='w'?'Silahlar':'Zırhlar'],['sell','Satış']]:[['mounts','Binekler'],['wings','Kanatlar'],['sell','Satış']]}
function kdVendorNear(){const id=NPC_OPEN_ID()|| (SHOPF==='w'?'silahci':SHOPF==='a'?'zirhci':'tuccar');if(typeof NPCS!=='undefined'){const n=NPCS.find(n=>n.id===id);return !!(n&&['tuccar','silahci','zirhci'].includes(id)&&Math.hypot(P.x-n.x,P.z-n.z)<7)}return nearNpc(id)}
function kdSell(i){if(sysKind!=='shop'||$('#wSys').hidden||dead||!kdVendorNear()||!Number.isInteger(i)||!P.inv[i])return false;const it=P.inv[i],price=sellPrice(it);if(!Number.isFinite(price)||price<0)return false;P.inv.splice(i,1);P.gold+=price;if(typeof sel!=='undefined')sel=null;log(esc(itemName(it))+' satıldı: '+fmt(price)+' akçe','#f3d36a');save();refreshWins();return true}
let kdShopPage=0;const KD_SHOP_PER=10;
function kdShopPager(n){const m=Math.max(1,Math.ceil(n/KD_SHOP_PER));kdShopPage=Math.min(m-1,Math.max(0,kdShopPage));return m<2?'':'<div class="kd-pager kd-shop-pager"><button data-kd-shopp="-1" aria-label="Önceki sayfa" '+(kdShopPage?'':'disabled')+'>‹</button><b>'+(kdShopPage+1)+' / '+m+'</b><button data-kd-shopp="1" aria-label="Sonraki sayfa" '+(kdShopPage<m-1?'':'disabled')+'>›</button></div>'}
function kdRenderShop(){
 if(!kdShopTabs().some(t=>t[0]===kdShopTab))kdShopTab=kdShopTabs()[0][0];
 const catalog=kdCatalog(),gear=['gear','wings','mounts'].includes(kdShopTab),rows=catalog[kdShopTab]||[];
 const q=gear?1:kdShopQty,who=SHOPF==='w'?'Silahçı Kerem':SHOPF==='a'?'Zırhçı Melike':'Tüccar Ayaz';
 $('#sysT').textContent=who+' · Market';
 const B=$('#sysBd'),old=B.scrollTop;
 const pager=kdShopPager(kdShopTab==='sell'?P.inv.length:rows.length);
 if(kdShopTab==='sell'){B.innerHTML='<div class="kd-market-head"><b>'+fmt(P.gold)+' akçe</b><span>Çanta '+P.inv.length+'/'+INV_N+'</span></div>'+kdTabs(kdShopTabs(),kdShopTab,'shop')+'<div class="kd-shop-grid">'+(P.inv.map((it,i)=>i<kdShopPage*KD_SHOP_PER||i>=(kdShopPage+1)*KD_SHOP_PER?'':'<div class="kd-shop-card" data-tipinv="'+i+'"><div class="kd-tile">'+kdItemIcon(it)+'</div><div class="kd-shop-name"><b>'+esc(itemName(it))+'</b><small>'+esc(rarOf(it).n)+' · '+esc(TYPES[it.type].n)+'</small></div><button class="mb sm kd-price" data-kd-sell="'+i+'">Sat · '+fmt(sellPrice(it))+' akçe</button></div>').join('')||'<p class="kd-empty">Satılabilir ekipman yok.</p>')+'</div>'+pager;B.scrollTop=old;return}
 B.innerHTML='<div class="kd-market-head"><div><b>'+fmt(P.gold)+'</b><small> akçe</small></div><span>Çanta '+P.inv.length+'/'+INV_N+'</span></div>'+kdTabs(kdShopTabs(),kdShopTab,'shop')+
 (!gear?'<div class="kd-qty"><span>Satın alma adedi</span>'+[1,10,50].map(n=>'<button class="kd-tab '+(q===n?'on':'')+'" data-kd-qty="'+n+'" aria-pressed="'+(q===n)+'">×'+n+'</button>').join('')+'</div>':'')+
 '<div class="kd-shop-grid">'+rows.slice(kdShopPage*KD_SHOP_PER,(kdShopPage+1)*KD_SHOP_PER).map(r=>'<div class="kd-shop-card" data-tipshop="'+r.sku+'"><div class="kd-tile">'+r.art()+'</div><div class="kd-shop-name"><b style="color:'+r.color+'">'+esc(r.name)+'</b><small>'+esc(r.desc)+'</small>'+(!gear?'<small>Çantada: '+fmt(r.sku==='hp'?P.pot:r.count||0)+'</small>':'')+'</div><button class="mb sm kd-price" data-kd-buy="'+r.sku+'" '+(P.gold<r.price*q||r.type&&invFree()<1||r.mount&&(kdMountOwn(r.mount)||P.lvl<r.lvl)?'disabled':'')+'>'+(r.mount&&kdMountOwn(r.mount)?'Sende var':fmt(r.price*q)+' akçe')+'</button></div>').join('')+'</div>'+pager+'<p class="kd-empty">Ekipman satmak için markette Satış sekmesini kullan.</p>';
 B.scrollTop=old;
}
{
 const prev=renderSysBody;renderSysBody=function(){if(sysKind!=='shop')return prev();if(!$('#wSys').hidden)kdRenderShop()};
 const open=openSys;openSys=function(k){if(k==='shop'){kdShopTab=/silahci|zirhci/.test(NPC_OPEN_ID())?'gear':'mounts';kdShopQty=1;kdShopPage=0}open(k)};
}
function kdBuy(sku){if(sysKind!=='shop'||$('#wSys').hidden||dead)return;if(!kdVendorNear()){log('Alışveriş için ilgili tüccarın yanına git.','#ff8a70');return}if(!kdShopTabs().some(t=>t[0]===kdShopTab)||kdShopTab==='sell')return;const row=(kdCatalog()[kdShopTab]||[]).find(r=>r.sku===sku);if(!row)return;
 if(row.mount){kdMountBuy(row.mount);return}const gear=!!row.type,q=gear?1:kdShopQty,total=row.price*q;if(![1,10,50].includes(q)||!Number.isFinite(total)||total<0)return;if(P.gold<total||gear&&invFree()<1)return;
 if(gear){const it=makeItem(row.type,row.t*7,0,0);if(row.gearClass)it.gearClass=row.gearClass;P.inv.push(it)}else if(sku==='hp')P.pot+=q;else{const k='pot_'+sku.slice(4);P.mats[k]=(P.mats[k]||0)+q}
 P.gold-=total;log('Satın alındı: '+row.name+(q>1?' ×'+q:''),'#f3d36a');tone(990,.06,'sine',.03);refreshWins();save();
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-kd-bag],[data-kd-page],[data-kd-stack],[data-kd-hp-use],[data-kd-shop],[data-kd-qty],[data-kd-buy],[data-kd-sell],[data-kd-shopp]');if(!el)return;const d=el.dataset;
 if(d.kdShopp){kdShopPage+=+d.kdShopp;kdRenderShop()}
 if(d.kdBag&&['all','gear','pot','loot','beast'].includes(d.kdBag)){kdBagTab=d.kdBag;kdBagPage=0;kdSelected=null;if(typeof sel!=='undefined')sel=null;renderInv()}
 if(d.kdPage!==undefined){kdBagPage=Math.max(0,+d.kdPage||0);renderInv()}
 if(d.kdStack){kdSelected=d.kdStack;if(typeof sel!=='undefined')sel=null;kdSelectVisual()}
 if(d.kdHpUse!==undefined)potion()
 if(d.kdShop&&kdShopTabs().some(t=>t[0]===d.kdShop)){kdShopTab=d.kdShop;kdShopQty=1;kdShopPage=0;kdRenderShop();$('#sysBd').scrollTop=0}
 if(d.kdQty&&[1,10,50].includes(+d.kdQty)){kdShopQty=+d.kdQty;kdRenderShop()}
 if(d.kdBuy)kdBuy(d.kdBuy);if(d.kdSell!==undefined)kdSell(+d.kdSell);
});
/* Storage v2: existing equipment stays in P.depot; stacks have separate slots. */
const KD_DEPOT_CAP=80;
let kdDepotTab='gear',kdDepotPick=null,kdDepotQty='all';
function kdDepotState(){if(!Array.isArray(P.depot))P.depot=[];if(!P.depotStacks||typeof P.depotStacks!=='object')P.depotStacks={pot:0,mats:{},cry:{}};P.depotStacks.mats??={};P.depotStacks.cry??={};P.depotStacks.pot??=0;return P.depotStacks}
function kdDepotStackRef(obj,id){if(id==='hp')return [obj,'pot'];if(id.startsWith('cry:')&&CRY[id.slice(4).split('_')[0]])return [obj.cry,id.slice(4)];if(MATDEF[id])return [obj.mats,id];return null}
function kdDepotTransfer(side,id,kind,amount){
 if(!['bag','depot'].includes(side)||sysKind!=='depot'||$('#wSys').hidden||dead||!nearNpc('depocu'))return false;
 const store=kdDepotState(),into=side==='bag';
 if(kind==='gear'){
  const from=into?P.inv:P.depot,to=into?P.depot:P.inv,i=Number(id);
  if(!Number.isInteger(i)||i<0||i>=from.length||!from[i]||to.length>=(into?KD_DEPOT_CAP:INV_N))return false;
  to.push(from.splice(i,1)[0]);if(typeof sel!=='undefined')sel=null;
 }else if(kind==='stack'){
  const from=kdDepotStackRef(into?P:store,id),to=kdDepotStackRef(into?store:P,id);if(!from||!to||!from[0]||!to[0])return false;
  const available=from[0][from[1]]||0,have=to[0][to[1]]||0,q=amount==='all'?available:Math.min(available,Number(amount));
  if(!Number.isSafeInteger(q)||q<=0||!Number.isSafeInteger(have+q)||into&&have===0&&kdStacks(store).length>=KD_DEPOT_CAP)return false;
  from[0][from[1]]=available-q;to[0][to[1]]=have+q;
 }else return false;
 kdDepotPick=null;save();refreshWins();return true;
}
function kdDepotRows(side,items,cap,kind){
 const select=kdDepotPick,html=items.map((it,i)=>{const gear=kind==='gear',id=gear?i:it.id,name=gear?itemName(it):it.name;
  return '<button class="kd-tile '+(select&&select.side===side&&select.id===String(id)?'on':'')+'" data-kd-storage-pick="'+side+':'+esc(String(id))+'" aria-label="'+esc(name)+'">'+(gear?kdItemIcon(it)+(it.plus?'<span class="kd-count">+'+it.plus+'</span>':''):it.art()+'<span class="kd-count">'+fmt(it.count)+'</span>')+'</button>'}).join('');
 return '<div class="kd-depot-grid">'+html+Array.from({length:Math.max(0,cap-items.length)},()=>'<div class="kd-tile kd-blank"></div>').join('')+'</div>';
}
function kdRenderDepot(){
 const store=kdDepotState(),gear=kdDepotTab==='gear',bag=gear?P.inv:kdStacks(),depot=gear?P.depot:kdStacks(store);
 const picked=kdDepotPick,selected=picked?(picked.side==='bag'?bag:depot)[gear?Number(picked.id):(picked.side==='bag'?bag:depot).findIndex(st=>st.id===picked.id)]:null;
 const name=selected?(gear?itemName(selected):selected.name):'Bir eşya seç';
 $('#sysT').textContent='Depocu Hasan · Kişisel depo';
 $('#sysBd').innerHTML=kdTabs([['gear','Ekipman'],['stack','İksir ve malzeme']],kdDepotTab,'depot-tab')+
 '<div class="kd-depot-layout"><section><header><b>Depo</b><span>'+depot.length+'/'+KD_DEPOT_CAP+'</span></header>'+kdDepotRows('depot',depot,KD_DEPOT_CAP,kdDepotTab)+'</section><section><header><b>Çanta</b><span>'+bag.length+(gear?'/'+INV_N:' çeşit')+'</span></header>'+kdDepotRows('bag',bag,gear?INV_N:Math.max(16,bag.length),kdDepotTab)+'</section></div>'+
 '<div class="kd-depot-action"><div><b>'+esc(name)+'</b>'+(selected?'<small>'+(gear?'Ekipman':fmt(selected.count)+' adet')+'</small>':'')+'</div>'+
 (!gear?'<div class="kd-qty">'+[1,10,'all'].map(q=>'<button class="kd-tab '+(String(q)===kdDepotQty?'on':'')+'" data-kd-depot-qty="'+q+'">'+(q==='all'?'Tümü':q)+'</button>').join('')+'</div>':'')+
 '<button class="mb" data-kd-storage-move '+(selected?'':'disabled')+'>'+(picked?.side==='depot'?'Çantaya al':'Depoya koy')+'</button></div>';
}
{const before=renderSysBody;renderSysBody=function(){if(sysKind==='depot'&&!$('#wSys').hidden){kdRenderDepot();return}before()};const open=openSys;openSys=function(k){if(k==='depot'){kdDepotTab='gear';kdDepotPick=null;kdDepotQty='all'}open(k)}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-kd-depot-tab],[data-kd-storage-pick],[data-kd-depot-qty],[data-kd-storage-move]');if(!b||sysKind!=='depot'||$('#wSys').hidden)return;
 const d=b.dataset;if(d.kdDepotTab&&['gear','stack'].includes(d.kdDepotTab)){kdDepotTab=d.kdDepotTab;kdDepotPick=null;kdRenderDepot()}
 else if(d.kdStoragePick){const [side,...id]=d.kdStoragePick.split(':');kdDepotPick={side,id:id.join(':')};kdRenderDepot()}
 else if(['1','10','all'].includes(d.kdDepotQty)){kdDepotQty=d.kdDepotQty;kdRenderDepot()}
 else if(d.kdStorageMove!==undefined&&kdDepotPick&&!kdDepotTransfer(kdDepotPick.side,kdDepotPick.id,kdDepotTab,kdDepotQty)){log('Aktarım yapılamadı. Kapasiteyi ve depocuya yakınlığını kontrol et.','#ff8a70')}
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
