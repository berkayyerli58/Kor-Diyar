/* =================== KOSTÜM SİSTEMİ (288) ===================
   Takılı kostümler P.kos={zirh,silah} içinde gerçek eşya olarak durur; gerçek ekipman P.eq'te kalır ve bütün savaş hesabı onu okur.
   Görünüş: kdZirhG (game_armor.js) ve kdKosSilah gerçek eşyanın yerine kostümün vekilini gösterir. Tanımlar: kostum_veri.js */
TYPES.kostum={n:'Kostüm',stat:'def',sl:'Görünüm',base:[0],tiers:['Kostüm']};
for(const k of KD_KOSTUM)if(k.tur==='silah'){KD_NIN_AILE[k.no]={id:k.id,ad:k.ad,ener:k.ener};if(k.cls==='war'&&k.yay){KD_CE_META[k.no]=k.meta;KD_CE_ENER[k.no]=k.ener}if(k.cls==='nin'&&k.yay)KD_NIN_UC[k.no]=k.meta}else if(k.tur==='zirh')KD_NIN_AILE[k.no]={id:k.id,ad:k.ad,ener:KD_KOS_FX[k.takim].ton};
const KD_KOS_TUR={zirh:'Zırh Kostümü',silah:'Silah Kostümü',binek:'Binek Kostümü'};
const kdKosYap=id=>KD_KOSTUM_ID.has(id)?{u:uid++,type:'kostum',kos:id,tier:0,plus:0,b:[],bound:1}:null;

/* ---- görünen silah ---- */
const kdSilahUyar=(k,it)=>!!it&&!it.rod&&!!k.yay===!!(it.yay&&k.cls!=='mag'&&k.cls!=='spi');
// Gerçek silah yoksa ya da türü tutmuyorsa kostüm pasif kalır; uygun silah takılınca kendiliğinden döner.
function kdKosSilah(p){const it=p?.eq?.silah||null,k=kdKosTanim(p?.kos?.silah);return k&&k.tur==='silah'&&k.cls===(p.cls||'war')&&kdSilahUyar(k,it)?{...it,tier:k.no,gearClass:k.cls}:it}
// Model inene kadar eski silah elde kalır; inince updWeapon yeniden çağrılır.
const kdKosHazir=k=>!!(k.cls==='nin'?kdNinSilah(k.yay,k.no):k.yay?kdCiftModel(k.no):kdTierWeapon(k.cls,k.no));
{const o=updWeapon;updWeapon=function(){const it=P?.eq?.silah,g=kdKosSilah(P);if(g===it||!g||!kdKosHazir(KD_KOSTUM_NO.get(g.tier)))return o();P.eq.silah=g;try{return o()}finally{P.eq.silah=it}}}
kdPortreSilah=function(){const s=slotsOf(ACC.user)[selSlot];return s?kdKosSilah(s):null};// slotsOf kaydı her seferinde yeniden okur: seçim burada yapılır
// Çift hançerde sol elin modeli aynı dosyada "sol" adıyla durur.
function kdKosSolAyir(inner,no){
 if(!KD_KOSTUM_NO.get(no)?.cift)return null;let s=null;inner.traverse(o=>{if(!s&&/^sol/i.test(o.name))s=o});if(!s)return null;s.updateWorldMatrix(true,false);const g=new THREE.Group();g.name=inner.name;s.matrixWorld.decompose(s.position,s.quaternion,s.scale);g.add(s);
 g.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.material=reg(o.material.clone());o.material.side=THREE.DoubleSide}});return g}
// Ay Işığı: çan, avuç merkezli aynı çerçevede durur; vuruş ve ışık noktaları değişmez.
function kdKosCan(no){
 const g=kdTierWeapon('spi',no)?.clone(true)||new THREE.Group(),tips=[];for(let i=0;i<8;i++){const a=i*Math.PI/4;tips.push(.14*Math.cos(a),.44,.14*Math.sin(a))}tips.push(0,.731,0);
 // Kademe çanının uç taşı kostümde yoktur: ışık ayarı boşta çalışır, +7 ve üstü parlama rengini kostüm çanının kendisinden okur.
 const govde=[...g.children];g.kdFanTipMesh={material:new THREE.MeshStandardMaterial(),userData:{},traverse:f=>{for(const q of govde)q.traverse(f)}};
 g.userData={axis:new THREE.Vector3(0,1,0),bladeStart:.35,bladeEnd:KD_FAN_RADIUS,len:1.175,kdBell:true,kdFan:true,kdTipPositions:tips};return g}

/* ---- görünen zırh: kumaş salınımı ve sabit canlı boya ---- */
{const o=kdArmorAttach;kdArmorAttach=function(actor,src,d,isPreview){const r=o(actor,src,d,isPreview),a=actor.kdArmor;if(!a||!(d.tier>=100))return r;
 a.skin.name='KDArmor_kostum';a.skin.userData.kdNinSet=[d.tier,'zirh'];kdGearLook(a.skin,7,true);a.look=7;actor.kdWingClearance=undefined;return r}}

/* ---- savaşçının iç yakası: kesim çizgisinin üstünde kalan eski gömlek yakası ve omuzları kostümün altından görünmesin diye boyna çekilir ve koyulaşır (köşe listesi: tools/kostum/ic_yaka.py) ---- */
const KD_IC_YAKA={n:21830,uv:[0.14554,0.99696],k:'13o 17 6 y 3j 15 m 2h 33 8 2a g b s 1 3 3d 1 2f m 2 6 1c l 3 2f 1 1o 1h 1 1j i 1 6 1u 1 c 1 k 1 1 3 1 q 2 1 1x 1 2 1 5 6 1 1 1 1 2 1 c 1 2 1 5 4 3 1 d 2 2 1 4 7 1 1 1 1 1 7 1 1 1 5 1 7 1 c 4 1 9 1 2 1 1 1 s 1 1 1 6 1 5 1 7 1 2 2 9 1 1 j 1 1 2 1 1 8 5 1 8 6 3 d 1 1 1 1 2 1 4 k 2 1 1 1 2 3 1 d 1 3 1 4 4 1 e l l 1 9 5 3 1 1 1 1 1 1 a 1 d 1 c f 7 1 1 6 w 1 5 l f 5 4 v 3 1 c i 10 p c 1 8 1 a 1 27 1 8 f 12 1g i 54 1u 1 2 1f e 7 1 2n 11 r 8 1p p 1 1r f a 4 1 1l d 1 6 1 j 1 1 1 23 3 1 6 8 1 1 1f 1 9 1 11 1 1 s 5 3 19 1 e 1 9 b 5 1 j 3 8 1 s 1 p 1 28 7 1 l 1 k 7 24 1 i d z f h 4 x h 1 3 4 1 9 j 3 1 b 8 b f v 1 4 1 3 1 b 4 3 o 1 r 1 1 c 7 1 c 1 18 1 d s 1 9 1 f p 4 f 1 r 6 b 1 1 5 h k 1 1 3 1 6 1a 1 9 9 f k i 4 1 p 1 j h 11 3 p 4 1 1 2 c q 1 m 2 1 1 5 l e c b 1 6 1 1 1 7 g 3 1 8 16 1 a 7 6 1 9 1 3 1 3 b 1 2 2 e 4 4 f 9 a 5 1 1 n c 5 2 1 1 a s 1 1 1 1 4 5 1 1 1 e 1 f 2 1 1 1 g n b a 1 5 2a w l g 1 2 13 1 o 1 y 5 1 2 1q 1 1 j 2 v j 1 1 4 8 d 1 4 7 1 b 1 o c a f u a 1 d 1 k 1 v 1 j 1 18 1 3 1 9 1 1 1 1 1 3 x 6 1 8 g 1 1u s 1 1j 1 1 1 t 1 1 15 1 10 1 y 1 i 1 8 1 l 1 17 1 9 1 15 1 s 1 s 1 b i 1 d h r 2i 9 1 1b 1 4 1 1 g 3 1 7 1 6 1 v 1 1 20 1 h f 2 1 1k 6 p 1 c 13 1 e 22 2 13 1 8 19 q 1 e 1k 1 1q w 1 v 1 1 1 v g o 1 8 1 1 v 1 2y n 1 33 1 1 c y b 1q bb 1 20 1i w 1 h 1n 1 2n 1 4 1v y 1q 1r 1 1 1y 1 1 n 1 8b 9 s 1k 1 2s 1 1o 1 1 7 4b 1 m 36 1z 1 14 l 10 7 1 1k k 1 48 21 9 1e 5h 1 o d 1 g 4 1m n v 1q 1t 1f s 5 i h 1 j 1 2 w 1 w 1 1j 8 y x a 1 i 1 v 5 1 4 w 1 6 3 1 o 8 1 p 1 d 1 1 c 1 4 1 v 1 d 2 1p 1 1 o 1 2 1 1 x o 1 1 1b 18 1 1u u 8 1 s 1 3 1q f 1 i 1h 1 1i v d k 1 1 1 4 1 g 5 1 1d 8 9 1 8 1 l 6 4 1 1 5 1 l j a 1 4 7 9 1 1 5 1 1q b e 7 9 1 5 4 8 8 5 1 4 1 h 1 1 4 1h 1 3 2 1 1 e 1 1 1 1 m 1 1 22 1 6 7 1 r o 9 1 5 1 m 3 1 j 1 s 1 o 1 7 6 1 3 q 1 2 y 1 1 1 a 3 1 2 1 m 1 1 1 d b 9 1 c 1g 2 l 5 1 8 11 v 6 1a 8 2 4 1 f t 1 s 2 r 1 d 1 1 7 1q 1 8 d 1j k v m 1 h 1 11 c 5 1 4 1 z 5 1 x 1 a 1 7 1 a 8 1 1i 13 1 l c 7 p 1 6 13 1 k w 1 7 19 1 l 1 1d f 1 17 u k 1c p 1 1 d 1 n 12 1 9 z 1 5 f 1 1 1 r 1q e p 1 1w 1 1 a q x 1 3l i 1 7 4 2l 1 n 1 1 22 r d 13 1 1 u 1 11 1 h v 1 n 1q 1 b 4 v 1 r a 1 6 j 1 r y 5 a 3 x 2p 1 o 4 1 y 1u 7 k f d 3 m 2f 1 9 31 5 o 1m 1 i 9 1 1b 17 p 1 4x 1 2r 9 2k z 3a 1 1g 1 14 1 11 1 1y 1 13 3 e 1 f 1 h 1 1 1 4 1 f 1 j 1 t 6 1 j 1 6 1 1 7 1 8 d a 1 1 e 1 1 5 1 1 1 7 1 1 r 1 2 1 1 5 1 1 1 g 1 3 1 4 1 m 1 1 1 1 2 1 a 1 2 1 k 9 1 3 1 1 1 1 g 1 2 4 1 3 1 1 1 4 1 1 1 1 1 f 1 1 7 1 2 1 2 1 2 3 1 1 2 1 b 3 2 3 1 e 1 g 1 5 1 1 j 1 1 1 2 1 1 3 1 h 1 5 1 1 1 1 1 1 1 1 1 3 1 3 1 4 3 1 b 6 3 p 1b 5 1 26 30 2i 1 23 1 18 d e 44 19 1 35 44 g 25 1w 3w 1s 1'};
const kdIcYakaG=new WeakMap();
function kdIcYaka(head,original){
 const p0=original.attributes.position;if(p0.count!==KD_IC_YAKA.n)return head;let o=kdIcYakaG.get(p0);
 if(!o){const p=p0.clone(),u=original.attributes.uv.clone();let i=0;for(const d of KD_IC_YAKA.k.split(' ')){i+=parseInt(d,36);const x=p.getX(i),z=p.getZ(i)+.035,r=Math.hypot(x,z),as=Math.max(0,r-.070),f=(Math.min(r,.070)+as*.10)/Math.max(r,1e-6);p.setXYZ(i,x*f,p.getY(i)-as*.55,z*f-.035);u.setXY(i,...KD_IC_YAKA.uv)}kdIcYakaG.set(p0,o={p,u})}
 head.setAttribute('position',o.p);head.setAttribute('uv',o.u);return head}
{const o=kdArmorHeadGeometry;kdArmorHeadGeometry=function(original,d,s){const g=o(original,d,s);return d.cls==='war'&&d.tier>=100?kdIcYaka(g,original):g}}

/* ---- geniş ağızlı çift el silahları: beklerken ve yürürken sapın çevresinde yatar, yere girmez; vuruşta ağız hedefe döner ---- */
const KD_KOS_YATIK={kuzgun_orak:1.75,bosluk_balta:1.35,yilan_balta:1.15,gok_kanat:1.15},kdYatikY=new THREE.Vector3(0,1,0),kdYatikQ=new THREE.Quaternion();
function kdKosYatir(actor,dt){
 const h=actor?.kdCe?.h;if(!h?.parent)return;const u=h.userData;if(u.kdYatik===undefined){u.kdYatik=0;for(const c of h.children){const m=/^kd_silah_cift([1-9]\d\d)$/.exec(c.name),k=m&&KD_KOSTUM_NO.get(+m[1]);if(k)u.kdYatik=KD_KOS_YATIK[k.kay||k.id]||0}u.kdYatikA=u.kdYatik}
 if(!u.kdYatik)return;const vur=actor.an?.lock>0||actor===me&&ATK.on;u.kdYatikA+=((vur?0:u.kdYatik)-u.kdYatikA)*(1-Math.exp(-dt*(vur?26:9)));kdYatikQ.setFromAxisAngle(kdYatikY,u.kdYatikA);
 for(const c of h.children){c.userData.kdYatik0??=c.quaternion.clone();c.quaternion.copy(kdYatikQ).multiply(c.userData.kdYatik0)}}

/* ---- ağ: yalnız kimlik gider; gelen kimlik tanımla, sınıfla ve seviyeyle doğrulanır ---- */
const kdKosPaket=p=>{const o={};for(const t of ['zirh','silah','binek'])if(kdKosTanim(p.kos?.[t]))o[t]=p.kos[t].kos;return o};
function kdKosAg(o,cls){const r={};if(o&&typeof o==='object')for(const t of ['zirh','silah','binek']){const k=typeof o[t]==='string'&&KD_KOSTUM_ID.get(o[t]);if(k&&k.tur===t&&kdKosSinif(k,cls))r[t]={type:'kostum',kos:k.id}}return r}

/* ---- kuşanma: eşya hiçbir adımda çoğalmaz ya da kaybolmaz ---- */
const kdKosBitir=yer=>{sel=null;kdSelected=null;if(me)me.kdArmorRequest=null;updWeapon();if(me?.meshy)kdSyncArmor(me,P.cls,kdZirhG(P));refreshWins();save();if(typeof kdIslemSes==='function')kdIslemSes('chain',.33,yer?1:.82)};
function kdKosTak(it){
 const i=P.inv.indexOf(it),k=kdKosTanim(it),yok=t=>{log(t,'#ff8a70');return false};if(!started||dead||i<0)return false;if(!k)return yok('Bu kostüm tanınmıyor. Oyunu güncelle.');
 if(!kdKosSinif(k,P.cls))return yok('Bu kostüm karakterine uygun değil.');
 const g=P.eq.silah;if(k.tur==='zirh'&&!P.eq.zirh)return yok('Zırh kostümü için önce gerçek bir zırh kuşan.');if(k.tur==='silah'&&(!g||g.rod))return yok('Silah kostümü için önce gerçek bir silah kuşan.');
 if(k.tur==='binek'&&P.binek!=='at')return yok('Binek kostümü için önce At Çağırma Madalyonunu Binek yuvasına tak.');if(k.tur==='silah'&&!kdSilahUyar(k,g))return yok('Bu kostüm mevcut silah türüne uygun değil.');
 P.kos??={};const eski=P.kos[k.tur],yer=P.canta?.['i'+it.u];if(eski)P.inv[i]=eski;else P.inv.splice(i,1);P.kos[k.tur]=it;
 if(P.canta){delete P.canta['i'+it.u];if(eski&&yer!==undefined)P.canta['i'+eski.u]=yer}kdKosBitir(1);return true}
function kdKosCikar(tur,hedef){
 const it=P.kos?.[tur];if(!started||dead||!it)return false;if(P.inv.length>=INV_N||!kdCantaBos()){log('Envanterinde yeterli boş alan yok.','#ff8a70');return false}
 delete P.kos[tur];P.inv.push(it);kdCanta();if(Number.isInteger(hedef))kdCantaKoy('i'+it.u,kdCellSpan(it),hedef);kdKosBitir(0);return true}
{const o=equipSel;equipSel=function(){const it=getSel();if(it?.type==='kostum'){if(sel?.src==='inv')kdKosTak(it);return}return o.apply(this,arguments)}}
{const o=migrateP;migrateP=function(){const r=o.apply(this,arguments),k=P.kos&&typeof P.kos==='object'&&!Array.isArray(P.kos)?P.kos:{};P.kos={};
 for(const [t,it] of Object.entries(k)){if(it?.type!=='kostum'||typeof it.kos!=='string')continue;const d=kdKosTanim(it);it.u??=uid++;if((t==='zirh'||t==='silah'||t==='binek')&&(!d||d.tur===t&&kdKosSinif(d,P.cls)))P.kos[t]=it;else P.inv.push(it)}return r}}

/* ---- pencere: envanterin içinde, solunda durur; bu yüzden kanat ve binek yuvalarının bütün eski davranışı aynen çalışır ---- */
let kdKosAcik=false;
const KD_KOS_SVG='<svg viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="kdKosG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1d79a"/><stop offset=".55" stop-color="#b98b45"/><stop offset="1" stop-color="#6d4a20"/></linearGradient><linearGradient id="kdKosK" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9c2a2c"/><stop offset="1" stop-color="#3e0d12"/></linearGradient></defs><path fill="url(#kdKosK)" stroke="url(#kdKosG)" stroke-width="1.3" stroke-linejoin="round" d="M14 8c-4 2-7 5-8 9-1 6 0 12-2 17 4 1 7-1 9 0 2 1 4 2 7 2s5-1 7-2c2-1 5 1 9 0-2-5-1-11-2-17-1-4-4-7-8-9z"/><path fill="#1c0a0b" d="M14 9c1 5 3 8 6 10 3-2 5-5 6-10-2 1.6-4 2.4-6 2.4S16 10.600 14 9z"/><path fill="none" stroke="url(#kdKosG)" stroke-width="1.1" stroke-linecap="round" d="M13 7c1 6 3.500 9.500 7 12 3.500-2.500 6-6 7-12M12 18c-1 5-1 10-2 15M28 18c1 5 1 10 2 15M20 21v14"/><path fill="url(#kdKosG)" d="M20 16.500l2.700 2.900L20 22.400l-2.700-3z"/><circle cx="20" cy="19.400" r="1" fill="#ffe9b8"/></svg>';
const KD_KOS_BOS={binek:'<svg viewBox="0 0 40 40"><path fill="#cbb894" d="M28 4l-2 5c4 3 7 8 7 14 0 7-2 11-2 13H13c0-6 3-9 6-13-3 0-5 1-7 3-2 1-4 2-6 0-2-1-2-3-1-5l8-10c2-3 6-5 10-5zM17 14a1.600 1.600 0 1 0 0 3 1.600 1.600 0 0 0 0-3z"/></svg>',silah:'<svg viewBox="0 0 40 60"><path fill="#cbb894" d="M20 3l4 7v27h6v4h-7.500v11l2 4h-9l2-4V41H10v-4h6V10z"/></svg>',zirh:'<svg viewBox="0 0 44 60"><path fill="#cbb894" d="M15 5c2 3 4 4 7 4s5-1 7-4l9 5 4 14-7 3-1-5-1 12 5 22H6l5-22-1-12-1 5-7-3 4-14z"/></svg>'};
function kdKosDugme(){return '<button type="button" class="kd-eq-cell kd-kos-ac'+(kdKosAcik?' acik':'')+'" data-kos-ac="1" aria-label="Kostümler" aria-expanded="'+kdKosAcik+'"><span class="kd-eq-icon">'+KD_KOS_SVG+'</span></button>'}
const kdKosYuva=t=>{const it=P.kos?.[t],k=kdKosTanim(it),pasif=k&&(t==='binek'?P.binek!=='at':t==='silah'?kdKosSilah(P)===(P.eq.silah||null):!P.eq.zirh);
 return '<button type="button" class="kd-eq-cell kd-kos-'+t+(it?' kd-equipped':'')+(pasif?' pasif':'')+'" data-kos="'+t+'" draggable="'+!!it+'" aria-label="'+KD_KOS_TUR[t]+(it?': '+esc(itemName(it)):' yuvası boş')+'"><span class="kd-eq-icon">'+(it?kdItemIcon(it):'<span class="kd-ghost">'+KD_KOS_BOS[t]+'</span>')+'</span></button>'};
function kdKosKanat(){const it=P.eq.kanat;return '<button type="button" class="kd-eq-cell'+(it?' kd-equipped':'')+'" data-eq="kanat" draggable="'+!!it+'" aria-label="Kanat'+(it?': '+esc(itemName(it)):' yuvası boş')+'"><span class="kd-eq-icon">'+(it?kdItemIcon(it):'<span class="kd-ghost">'+kdItemIcon({type:'kanat',tier:0,plus:0,b:[]})+'</span>')+'</span></button>'}
function kdKosCiz(){
 let w=$('#wKos');if(!kdKosAcik||$('#wInv').hidden){w?.remove();return}
 if(!w){w=document.createElement('div');w.id='wKos';w.setAttribute('role','dialog');w.setAttribute('aria-label','Kostümler');$('#wInv').append(w)}
 w.innerHTML='<header><span>Kostümler</span><button type="button" class="kd-x" data-kos-kapat="1" aria-label="Kapat"></button></header><div class="kd-kos-ic">'+kdKosYuva('silah')+kdKosYuva('zirh')+kdBinekYuva()+kdKosYuva('binek')+kdKosKanat()+'</div>';kdKosYerles()}
// Varsayılan yer envanterin solu; sığmazsa sağı, o da olmazsa üstüne biner ama ekrandan taşmaz.
function kdKosYerles(){const w=$('#wKos');if(!w)return;const r=$('#wInv').getBoundingClientRect(),k=r.width/$('#wInv').offsetWidth||1,g=(w.offsetWidth+4)*k,sag=r.left<g&&innerWidth-r.right>=g;w.classList.toggle('sag',sag);const tas=sag?0:Math.max(0,g-r.left);w.style.transform=tas?'translateX('+Math.ceil(tas/k)+'px)':''}
function kdKosAc(v=!kdKosAcik){kdKosAcik=!!v;$('#tip').hidden=true;const b=document.querySelector('#wInv [data-kos-ac]');b?.classList.toggle('acik',kdKosAcik);b?.setAttribute('aria-expanded',kdKosAcik);kdKosCiz()}
{const o=renderInv;renderInv=function(){const r=o.apply(this,arguments);kdKosCiz();return r}}
{const o=kdUstKapat;kdUstKapat=function(){if(kdKosAcik&&!$('#wInv').hidden){const u=typeof kdUstPencere==='function'&&kdUstPencere();if(!u||u.id==='wInv'){kdKosAc(false);return true}}return o.apply(this,arguments)}}
new MutationObserver(()=>{if($('#wInv').hidden&&kdKosAcik){kdKosAcik=false;$('#wKos')?.remove()}}).observe($('#wInv'),{attributes:true,attributeFilter:['hidden','style']});
addEventListener('resize',()=>kdKosYerles());addEventListener('pointerup',()=>{if(kdKosAcik)kdKosYerles()});
document.addEventListener('click',e=>{const b=e.target.closest?.('#wInv [data-kos-ac],#wInv [data-kos-kapat],#wInv [data-binek]');if(!b)return;
 if(b.dataset.kosAc)kdKosAc();else if(b.dataset.kosKapat)kdKosAc(false);else if(started&&MOUNTS[b.dataset.binek]){if(b.dataset.binek==='at')kdAtMadalyon();else kdBinekTusu()}});
document.addEventListener('contextmenu',e=>{const b=e.target.closest?.('#wInv [data-kos],#wInv [data-kos-ac]');if(!b)return;e.preventDefault();$('#tip').hidden=true;if(b.dataset.kos)kdKosCikar(b.dataset.kos)});
document.addEventListener('dblclick',e=>{const b=e.button===0&&e.target.closest?.('#wInv [data-kos]');if(b)kdKosCikar(b.dataset.kos)});
// Sürükleme: çantadan yuvaya, yuvadan çantaya. Kostüm düğmesine bırakılan eşya yerinden oynamaz.
let kdKosTas=null;
document.addEventListener('dragstart',e=>{const b=e.target.closest?.('#wInv [data-kos]'),i=e.target.closest?.('#wInv [data-i]');kdKosTas=null;if(b){const it=P.kos?.[b.dataset.kos];if(!it)return;kdKosTas={it,giy:b.dataset.kos};kdYerT={el:b,span:kdCellSpan(it),key:'i'+it.u,giy:true,satir:0};e.dataTransfer.setData('text/plain','Kor Diyar kostüm');e.dataTransfer.effectAllowed='move'}else if(i){const it=P.inv[+i.dataset.i];if(it?.type==='kostum')kdKosTas={it}}});
document.addEventListener('dragover',e=>{if(!kdKosTas||kdKosTas.giy)return;const b=e.target.closest?.('#wInv [data-kos]');if(!b)return;e.preventDefault();const ok=kdKosTanim(kdKosTas.it)?.tur===b.dataset.kos;e.dataTransfer.dropEffect='move';b.classList.toggle('kd-iyi',ok);b.classList.toggle('kd-kotu',!ok)});
document.addEventListener('dragleave',e=>e.target.closest?.('#wInv [data-kos]')?.classList.remove('kd-iyi','kd-kotu'));
document.addEventListener('drop',e=>{const t=kdKosTas;if(!t)return;const b=e.target.closest?.('#wInv [data-kos]'),i=t.giy?kdYerT?.son??-1:-1;if(b&&!t.giy){e.preventDefault();kdKosTas=null;if(kdKosTanim(t.it)?.tur===b.dataset.kos)kdKosTak(t.it);return}
 if(t.giy&&i>=0){e.preventDefault();e.stopImmediatePropagation();kdKosTas=null;kdYerGolge(-1);kdYerT=null;kdKosCikar(t.giy,i)}},true);
document.addEventListener('dragend',()=>{kdKosTas=null;for(const b of document.querySelectorAll('#wInv [data-kos]'))b.classList.remove('kd-iyi','kd-kotu')});

/* ---- ipucu ---- */
{const o=kdItemTip;kdItemTip=function(it,...a){const k=it?.type==='kostum'&&kdKosTanim(it);if(!k)return it?.type==='kostum'?'<div class="kd-tip"><div class="ti-ad">Kostüm</div></div>':o(it,...a);const tak=P.kos?.[k.tur]===it;
 return '<div class="kd-tip"><div class="ti-ad" style="color:#ffd27a">'+esc(k.ad)+'</div>'+kdTipRow(KD_KOS_TUR[k.tur],'efs')+kdTipRow('Takım: '+KD_KOS_TAKIM[k.takim],'acik')+kdTipRow(k.tur==='binek'?'Bütün karakterler · atının görünüşü':k.tur==='zirh'?KD_KOS_CINS_AD[k.cins]+' karakterler':KD_CLS_TR[k.cls]||CLASSES[k.cls]?.n||'',kdKosSinif(k,P.cls)?'':'kir')+(k.silah?kdTipRow('Silah Türü: '+k.silah):'')+kdTipRow('Tür: Kalıcı Kostüm')+kdTipRow('Görünüm Özelliği: '+esc(k.ozel),'acik')+kdTipRow(it.dukkan?'Tıkla: kombini üstünde dene.':'Sağ tık ile '+(tak?'çıkar.':'kuşan.'),'sol')+'</div>'}}
{const o=kdTipTarget;kdTipTarget=function(t){const b=t?.closest?.('#wInv [data-kos],#wInv [data-kos-ac]');if(b){if(b.dataset.kosAc)return {kdYazi:'Kostümler'};return P.kos?.[b.dataset.kos]||{kdYazi:KD_KOS_TUR[b.dataset.kos],alt:'Yuva boş'}}return o(t)}}
{const o=tipHTML;tipHTML=function(it){return it?.kdYazi?'<div class="kd-tip"><div class="ti-ad">'+it.kdYazi+'</div>'+(it.alt?kdTipRow(it.alt,'sol'):'')+'</div>':o(it)}}

/* ---- takım efekti: duman, hale, yıldız, küre, kıvılcım, yaprak ve elektriklenme. Zırh ve silah aynı takım satırını (KD_KOS_FX) okur.
   Gerçek ışık yoktur. Oyuncu başına bir parçacık çizimi ve yalnız şimşekli takımda bir şerit çizimi vardır; havuzlar sabittir. ---- */
const KD_DUMAN={ac:true,guc:1,n:120,say:0};
// Silah kostümünün bütün ışıkları (hale, yıldız, kıvılcım, şimşek, iç ışık ve +7 üstü parlama) bu oranla çarpılır; zırhın ışığı değişmez.
const KD_KOS_SILAH=.74;
const KD_KFX_YER=[['LeftArm',.10,.05],['RightArm',.10,.05],['Spine2',.17,.03],['Spine',.16,0],['Hips',.18,0],['LeftForeArm',.08,0],['RightForeArm',.08,0],['LeftUpLeg',.12,-.12],['RightUpLeg',.12,-.12],['LeftLeg',.10,-.06],['RightLeg',.10,-.06]];
const KD_KFX_YOL=[[0,5],[1,6],[2,3],[2,0],[2,1],[3,4],[4,7],[4,8],[7,9],[8,10]];// şimşeğin gezdiği komşu yerler
const KD_DUMAN_VS='attribute vec4 kd;attribute vec4 kr;varying vec4 vK;varying vec4 vR;uniform float px;void main(){vK=kd;vR=kr;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(kd.y*px/max(.5,-m.z),0.,kr.w>3.5&&kr.w<4.5?900.:260.);}';
const KD_DUMAN_FS=`varying vec4 vK;varying vec4 vR;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 p=gl_PointCoord-.5;vec3 c=vR.rgb;float T=vR.w,a=0.,k=0.;
 if(T<.5){float w=vK.z+vK.x*.9;p=mat2(cos(w),-sin(w),sin(w),cos(w))*p;float r=length(p*vec2(1.45,1.))*2.,d=n(p*5.+vK.z*7.)*.62+n(p*11.-vK.z*3.)*.38;a=(1.-smoothstep(.12,1.,r+(.5-d)*.85))*(.35+.9*d)*smoothstep(0.,.22,vK.x)*(1.-smoothstep(.45,1.,vK.x))*vK.w;k=a;c*=.65+.55*d;}
 else if(T<1.5){vec2 q=abs(p);float r=length(p),s=exp(-q.x*46.)*exp(-q.y*8.5)+exp(-q.y*46.)*exp(-q.x*8.5)+.9*exp(-r*r*420.)+.16*exp(-r*r*34.);a=s*(1.-smoothstep(.36,.5,r))*pow(sin(3.1416*vK.x),1.4)*vK.w;k=min(.75,a*.45);c=mix(c,vec3(1.),smoothstep(.55,1.3,s)*.75);}
 else if(T<2.5){float r=length(p),s=exp(-r*r*150.)+.42*exp(-r*r*26.);a=s*(1.-smoothstep(.34,.5,r))*sin(3.1416*vK.x)*vK.w;k=min(.6,a*.35);c=mix(c,vec3(1.),smoothstep(.6,1.3,s)*.8);}
 else if(T<3.5){float w=vK.z+vK.x*5.,y=.35+.65*abs(sin(vK.z*3.+vK.x*8.));p=mat2(cos(w),-sin(w),sin(w),cos(w))*p;p.x/=y;float e=.15*(1.-pow(abs(p.y)/.40,1.7));if(abs(p.y)>.40||abs(p.x)>e)discard;k=smoothstep(0.,.12,vK.x)*(1.-smoothstep(.75,1.,vK.x))*vK.w;a=k;c*=.55+.6*(1.-smoothstep(0.,e,abs(p.x)))-.25*step(abs(p.x),.012);}
 else if(T<4.5){float r=length(p)*2.,d=n(p*4.5+vec2(vK.z,t*.75+vK.z))*.6+n(p*10.+vec2(vK.z*2.,t*1.35))*.4;a=pow(max(0.,1.-r),1.35)*(.45+.95*d)*(1.-smoothstep(.55,1.,r+(.5-d)*.55))*vK.w;k=a*.42;}
 else{float r=length(p*vec2(1.7,1.));a=(exp(-r*r*240.)+.30*exp(-r*r*40.))*(1.-vK.x)*vK.w;c=mix(c,vec3(1.,.95,.8),exp(-r*r*500.));}
 if(a<.003)discard;gl_FragColor=vec4(c*a,k);}`;
const KD_SIM_VS='attribute vec2 al;varying vec2 vA;varying vec3 vC;attribute vec3 kr;void main(){vA=al;vC=kr;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const KD_SIM_FS='varying vec2 vA;varying vec3 vC;void main(){float e=abs(vA.x),g=exp(-e*e*70.),h=exp(-e*e*6.)*(1.-e);gl_FragColor=vec4((mix(vC,vec3(1.),.8)*g+vC*h*.55)*vA.y,0.);}';
let kdDumanMat=null,kdSimMat=null;
const kdKosBirim={blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation,transparent:true,depthWrite:false,toneMapped:false};
const kdKosDin=(g,ad,n,b)=>{const a=new THREE.BufferAttribute(new Float32Array(n*b),b);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(ad,a);return a};
// Giyili görünüşten takım okunur: gerçek kostüm, deneme ve ağdaki oyuncu aynı yolu kullanır.
function kdKosGiyili(a){const m=/^assets\/kostum\/(\w+)_(?:war|mag|nin|spi)\.glb$/.exec(a?.kdArmor?.model||'');return m&&KD_KOSTUM_ID.get(m[1])||null}
function kdKosTutanak(a){const L=[];for(const h of a.kdNin?.holders?.length?a.kdNin.holders:[a.kdFan?.holder||a.kdCe?.h||a.kdMageStaff?.holder||a.kdPortraitSword||(a===me?wHold:a.ctx?.[4])]){
 if(!h?.parent)continue;let u=h.userData;if(u.kdKosNo===undefined){u.kdKosNo=0;h.traverse(o=>{const m=/^kd_silah_[a-z]+([1-9]\d\d)$/.exec(o.name);if(m)u.kdKosNo=+m[1]})}
 const k=u.kdKosNo&&KD_KOSTUM_NO.get(u.kdKosNo);if(k&&Number.isFinite(u.bladeEnd))L.push([h,k])}return L}
function kdDumanKur(actor){
 const n=KD_DUMAN.n+12,g=new THREE.BufferGeometry();kdKosDin(g,'position',n,3);kdKosDin(g,'kd',n,4);kdKosDin(g,'kr',n,4);
 kdDumanMat??=new THREE.ShaderMaterial({uniforms:{px:{value:900},t:{value:0}},vertexShader:KD_DUMAN_VS,fragmentShader:KD_DUMAN_FS,...kdKosBirim});
 const m=new THREE.Points(g,kdDumanMat);m.frustumCulled=false;m.renderOrder=5;m.name='kd_kostum_duman';scene.add(m);KD_DUMAN.say++;const B=ad=>actor.obj.getObjectByName('mixamorig'+ad)||actor.obj.getObjectByName('mixamorig:'+ad)||actor.obj.getObjectByName(ad);
 return actor.kdDuman={m,no:0,t:{},sim:null,ark:[],P:Array.from({length:KD_DUMAN.n},()=>({y:9,o:1,x:0,v:0,z:0,b:0,s:0,a:0,vx:0,vz:0,vy:0,T:0,g:0,c:new THREE.Color()})),bones:KD_KFX_YER.map(y=>[B(y[0]),y[1],y[2],new THREE.Vector3()]).filter(b=>b[0]),son:new THREE.Vector3(1e9,0,0)}}
function kdSimKur(d){
 const A=6,N=9,g=new THREE.BufferGeometry(),I=[];kdKosDin(g,'position',A*N*2,3);kdKosDin(g,'al',A*N*2,2);kdKosDin(g,'kr',A*N*2,3);for(let a=0;a<A;a++)for(let i=0;i<N-1;i++){const q=(a*N+i)*2;I.push(q,q+1,q+2,q+1,q+3,q+2)}g.setIndex(I);
 kdSimMat??=new THREE.ShaderMaterial({vertexShader:KD_SIM_VS,fragmentShader:KD_SIM_FS,side:THREE.DoubleSide,...kdKosBirim});const m=new THREE.Mesh(g,kdSimMat);m.frustumCulled=false;m.renderOrder=6;m.name='kd_kostum_simsek';scene.add(m);return d.sim={m,A,N}}
function kdDumanSil(actor){const d=actor?.kdDuman;if(!d)return;actor.kdDuman=null;d.m.removeFromParent();d.m.geometry.dispose();if(d.sim){d.sim.m.removeFromParent();d.sim.m.geometry.dispose()}kdRuhEjSil(d);KD_DUMAN.say--}
const kdDumanV=new THREE.Vector3(),kdDumanW=new THREE.Vector3(),kdDumanX=new THREE.Vector3(),kdDumanC=new THREE.Color(),kdKosRenk=new Map(),kdKosR=h=>kdKosRenk.get(h)||(kdKosRenk.set(h,new THREE.Color(h).convertLinearToSRGB()),kdKosRenk.get(h));
// Kameraya dönük yüzeyde bir nokta: parıltı gövdenin içinde kalmaz, üstünde çakar.
function kdKosNokta(d,out,i=-1){const b=d.bones[i>=0&&i<d.bones.length?i:Math.floor(Math.random()*d.bones.length)],x=camera.position.x-b[3].x,z=camera.position.z-b[3].z,l=Math.hypot(x,z)||1,a=Math.atan2(z/l,x/l)+(Math.random()-.5)*3.1,r=b[1]*(1.05+.35*Math.random());return out.set(b[3].x+Math.cos(a)*r,b[3].y+b[2]+(Math.random()-.5)*.22,b[3].z+Math.sin(a)*r)}
function kdKosAgiz(h,out,u){const q=h.userData,s=q.kdAuraBow?-q.kdAuraBow.neg*.9:q.bladeStart||0,e=q.kdAuraBow?q.kdAuraBow.pos*.9:q.bladeEnd;return h.localToWorld(out.copy(q.bladeAxis||kdKosY).multiplyScalar(s+(e-s)*u))}
const kdKosY=new THREE.Vector3(0,1,0);
function kdKosDog(d,T,f,yer,sil){
 const z=d.P[d.no=(d.no+1)%d.P.length],r=Math.random;if(z.y<z.o&&z.T===4)return;z.x=yer.x;z.v=yer.y;z.z=yer.z;z.y=0;z.T=T;z.s=r()*6.283;z.g=0;z.vx=(r()-.5)*.10;z.vz=(r()-.5)*.10;
 if(T===0){z.o=R(.8,1.7);z.b=sil?R(.10,.17):R(.13,.24);z.a=R(.30,.50)*Math.min(1.4,KD_DUMAN.guc);z.vy=R(.14,.36);z.c.copy(kdKosR(r()<.66?f.duman[0]:f.duman[1]))}
 else if(T===1){z.o=R(.45,1.05);z.b=R(.13,.29);z.a=R(1.05,1.5);z.vy=R(-.02,.12);z.c.copy(kdKosR(f.ton)).lerp(kdKosR(f.ton2),r()*.6)}
 else if(T===2){z.o=R(.9,1.9);z.b=R(.07,.16);z.a=R(.7,1.);z.vy=R(.08,.30);z.vx*=2;z.vz*=2;z.c.copy(kdKosR(f.ton)).lerp(kdKosR(f.ton2),r()*.35)}
 else if(T===3){z.o=R(1.3,2.4);z.b=R(.055,.095);z.a=.95;z.vy=R(.10,.35);z.g=-.28;z.vx*=4.5;z.vz*=4.5;z.c.copy(kdKosR(r()<.6?f.ton:0x2a9a48))}
 else{z.o=R(.6,1.3);z.b=R(.030,.060);z.a=R(.9,1.2);z.vy=R(.35,.85);z.vx*=3;z.vz*=3;z.c.copy(kdKosR(r()<.6?f.ton:f.ton2))}
 if(sil&&(T===1||T===2||T===5))z.a*=KD_KOS_SILAH}
function kdKosSimsek(d,dt,L,f,g){
 // her yay iki yakın nokta arasında kırılır, kısa sürede söner; şekli saniyede yirmi beş kez yenilenir
 const s=d.sim||kdSimKur(d),G=s.m.geometry.attributes;
 for(const [fx,h,hiz] of L){d.t[h?'ss':'sz']=(d.t[h?'ss':'sz']||0)+dt*hiz*g;const ad=h?'ss':'sz';while(d.t[ad]>=1){d.t[ad]-=1;const yol=KD_KFX_YOL[Math.floor(Math.random()*KD_KFX_YOL.length)],u=Math.random()*.55,e={o:R(.18,.38),y:0,j:9,h,a:yol[0],b:yol[1],u,w:u+R(.22,.45),fx,k:[],A:new THREE.Vector3(),B:new THREE.Vector3(),ka:Math.random()};if(d.ark.length<s.A){if(!h){kdKosNokta(d,e.A,e.a);kdKosNokta(d,e.B,e.b);e.A.sub(d.bones[e.a]?.[3]||e.A);e.B.sub(d.bones[e.b]?.[3]||e.B)}d.ark.push(e)}}}
 d.ark=d.ark.filter(e=>(e.y+=dt)<e.o&&(!e.h||e.h.parent));let q=0;
 for(const e of d.ark){e.j+=dt;if(e.j>.04){e.j=0;e.k=Array.from({length:s.N},(_,i)=>i&&i<s.N-1?[Math.random()-.5,Math.random()-.5,Math.random()-.5]:[0,0,0])}
  const A=kdDumanV,B=kdDumanW;if(e.h){kdKosAgiz(e.h,A,e.u);kdKosAgiz(e.h,B,Math.min(1,e.w))}else{const a=d.bones[e.a],b=d.bones[e.b];if(!a||!b)continue;A.copy(a[3]).add(e.A);B.copy(b[3]).add(e.B)}
  const l=A.distanceTo(B),c=kdKosR(e.fx.ton),par=(e.y<.03?1:.55+.45*Math.random())*(1-e.y/e.o*.6)*(e.h?KD_KOS_SILAH:1);let px=0,py=0,pz=0;
  for(let i=0;i<s.N;i++){const u=i/(s.N-1),w=Math.sin(Math.PI*u),J=e.k[i],x=A.x+(B.x-A.x)*u+J[0]*l*.42*w,y=A.y+(B.y-A.y)*u+J[1]*l*.42*w,z=A.z+(B.z-A.z)*u+J[2]*l*.42*w;
   kdDumanX.set(i?x-px:B.x-A.x,i?y-py:B.y-A.y,i?z-pz:B.z-A.z).cross(kdDumanC2.set(camera.position.x-x,camera.position.y-y,camera.position.z-z)).normalize().multiplyScalar(.030*(d.kalin||1)*(.55+.45*w));px=x;py=y;pz=z;
   for(const n of[-1,1]){G.position.setXYZ(q,x+kdDumanX.x*n,y+kdDumanX.y*n,z+kdDumanX.z*n);G.al.setXY(q,n,par);G.kr.setXYZ(q,c.r,c.g,c.b);q++}}}
 s.m.geometry.setDrawRange(0,q/(s.N*2)*(s.N-1)*6);s.m.visible=q>0;G.position.needsUpdate=G.al.needsUpdate=G.kr.needsUpdate=true}
const kdDumanC2=new THREE.Vector3();
/* ---- duman ejderhası: düz kurulmuş tek model, gölgelendiricide yörüngeye bükülür (tools/kostum/ejder_ruh.py). Bir tur yaklaşık 6 saniyedir. ---- */
const KD_RUH_EJ={g:null,say:0,hiz:1.05,ucu:4};
const KD_RUH_EJ_VS=`attribute vec4 color;varying vec3 vN;varying vec3 vV;varying vec2 vU;varying float vL;uniform float uF,uT,uR,uY;
vec3 C(float f){float r=uR*(1.+.09*sin(f*1.7+uT*.31));return vec3(cos(f)*r,uY+.27*sin(f+uT*.23)+.08*sin(f*2.3-uT*.4),sin(f)*r);}
void main(){float f=uF-position.x/uR;vec3 c=C(f),X=normalize(C(f-.03)-C(f+.03)),Z=normalize(cross(X,vec3(0.,1.,0.))),Y=cross(Z,X),p=c+Y*position.y+Z*position.z,n=X*normal.x+Y*normal.y+Z*normal.z;vec4 m=modelViewMatrix*vec4(p,1.);vN=normalMatrix*n;vV=-m.xyz;vU=uv;vL=color.r;gl_Position=projectionMatrix*m;}`;
const KD_RUH_EJ_FS=`varying vec3 vN;varying vec3 vV;varying vec2 vU;varying float vL;uniform float uT,uA;uniform vec3 uC,uK;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){float e=1.-abs(dot(normalize(vN),normalize(vV))),d=n(vec2(vU.x*5.+uT*.55,vU.y*7.))*.6+n(vec2(vU.x*13.+uT*.9,vU.y*15.))*.4,k=(1.-smoothstep(2.7,4.1,vU.x)),
 q=abs(fract(vU.x*17.+abs(fract(vU.y*9.)-.5)*.9)-.5)*2.,pul=vU.x>.02?smoothstep(.72,1.,q)*.35:0.,goz=step(.985,vL),
 a=clamp((.46+.50*e)*(.38+1.05*d)*k*uA,0.,1.);vec3 c=mix(uK,uC,clamp(e*e*e*.90+pul+vL*vL*.60+(d-.5)*.45-.06,0.,1.));a=max(a,goz*uA);c=mix(c,mix(uC,vec3(1.),.65),goz);
 if(a<.02)discard;gl_FragColor=vec4(c*a+uC*(e*e*e*.45+goz*.6)*a*k,a*.86);}`;
function kdRuhEjder(actor,p,s,f,ac){
 const d=actor.kdDuman,o=actor.obj;let e=d.ej;if(!ac||!f?.ejder){if(e){e.a-=s*1.6;if(e.a<=0){kdRuhEjSil(d);return}}else return}
 if(!e){if(KD_RUH_EJ.say>=KD_RUH_EJ.ucu)return;if(!KD_RUH_EJ.g){if(KD_RUH_EJ.g===null){KD_RUH_EJ.g=0;kdLoadAsset('assets/efekt/ejder_ruh.glb',{profile:'static'}).then(g=>g.scene.traverse(q=>{if(q.isMesh)KD_RUH_EJ.g=q.geometry})).catch(x=>console.warn('Duman ejderhası',x))}return}
  const u={uF:{value:Math.random()*6},uT:{value:0},uR:{value:.80},uY:{value:1.02},uA:{value:0},uC:{value:new THREE.Color()},uK:{value:new THREE.Color()}},m=new THREE.Mesh(KD_RUH_EJ.g,new THREE.ShaderMaterial({uniforms:u,vertexShader:KD_RUH_EJ_VS,fragmentShader:KD_RUH_EJ_FS,side:THREE.DoubleSide,...kdKosBirim,depthWrite:true}));m.frustumCulled=false;m.renderOrder=4;m.name='kd_ejder_ruh';scene.add(m);KD_RUH_EJ.say++;e=d.ej={m,u,a:0,y:new THREE.Vector3().copy(o.position)}}
 const u=e.u,bin=!!(p.binek&&(actor===me?mount:actor.ctx?.[7]));if(ac&&f?.ejder){e.a=Math.min(1,e.a+s*.8);u.uC.value.copy(kdKosR(f.ejder[0]));u.uK.value.copy(kdKosR(f.ejder[1])).multiplyScalar(.45)}
 u.uF.value+=s*KD_RUH_EJ.hiz;u.uT.value+=s;u.uA.value=e.a*.92*Math.min(1.1,KD_DUMAN.guc);u.uR.value+=((bin?1.35:.80)-u.uR.value)*.05;u.uY.value+=((bin?.66:1.02)-u.uY.value)*.05;
 // koşarken biraz geriden gelir
 e.y.lerp(o.position,1-Math.exp(-s*9));if(e.y.distanceTo(o.position)>3)e.y.copy(o.position);e.m.position.copy(e.y);e.m.visible=o.visible}
function kdRuhEjSil(d){const e=d?.ej;if(!e)return;d.ej=null;e.m.removeFromParent();e.m.material.dispose();KD_RUH_EJ.say--}
// Ejderhanın gövdesinden kopan duman için yörüngede bir nokta (gölgelendiricideki eğrinin aynısı).
function kdRuhEjNokta(e,out){const u=e.u,x=Math.random()*3.2,R0=u.uR.value,T=u.uT.value,f=u.uF.value-x/R0,r=R0*(1+.09*Math.sin(f*1.7+T*.31));return out.set(e.m.position.x+Math.cos(f)*r,e.m.position.y+u.uY.value+.27*Math.sin(f+T*.23)+.08*Math.sin(f*2.3-T*.4),e.m.position.z+Math.sin(f)*r)}
function kdDumanTik(actor,p,dt,ben){
 const o=actor?.obj;if(!o)return;const uz=Math.hypot(camera.position.x-o.position.x,camera.position.z-o.position.z),q=qk==='potato'?0:qk==='low'?.5:1,gor=KD_DUMAN.ac&&q&&o.visible&&!(p.fx?.gizli?.t>0)&&uz<(ben?60:30)&&!(ben&&dead);
 const zk=gor?kdKosGiyili(actor):null,S=gor?kdKosTutanak(actor):[];if(!zk&&!S.length){if(actor.kdDuman)kdDumanSil(actor);return}
 const d=actor.kdDuman||kdDumanKur(actor),A=d.m.geometry.attributes,s=Math.min(.05,dt),zf=zk&&KD_KOS_FX[zk.takim],g=KD_DUMAN.guc*q*(ben?1:.55);if(d.son.distanceTo(o.position)>4)for(const z of d.P)z.y=z.o+1;
 const vx=dt>0?(o.position.x-d.son.x)/dt:0,vz=dt>0?(o.position.z-d.son.z)/dt:0,hiz=d.son.x>1e8?0:Math.min(9,Math.hypot(vx,vz));d.son.copy(o.position);for(const b of d.bones)b[0].getWorldPosition(b[3]);
 const dog=(ad,T,oran,f,yer,sil)=>{if(!(oran>0))return;d.t[ad]=(d.t[ad]||0)+s*oran*g;while(d.t[ad]>=1){d.t[ad]-=1;kdKosDog(d,T,f,yer(),sil)}},V=kdDumanV;
 if(zf){const y=()=>kdKosNokta(d,V);dog('z0',0,(10+hiz*1.4)*zf.duman[2],zf,y);dog('z1',1,zf.yildiz,zf,y);dog('z2',2,zf.kure,zf,y);dog('z3',3,zf.yaprak,zf,y);dog('z5',5,zf.kivilcim,zf,y)}
 kdRuhEjder(actor,p,s,zf,zf?.ejder&&q>=(ben?.5:1)&&uz<(ben?60:20));if(d.ej&&zf)dog('e0',0,7,zf,()=>kdRuhEjNokta(d.ej,V),1);
 const pay=S.length>1?.55:1,L=zf?.simsek?[[zf,null,zf.simsek]]:[];
 for(const [i,[h,k]] of S.entries()){const f=KD_KOS_FX[k.takim],y=()=>{kdKosAgiz(h,V,Math.random());V.x+=(Math.random()-.5)*.10;V.y+=(Math.random()-.5)*.10;V.z+=(Math.random()-.5)*.10;return V};
  dog('s0'+i,0,4.5*f.duman[2]*pay,f,y,1);dog('s1'+i,1,(f.yildiz*.9+.6)*pay,f,y,1);dog('s2'+i,2,f.kure*.8*pay,f,y,1);dog('s3'+i,3,f.yaprak*.7*pay,f,y,1);dog('s5'+i,5,f.kivilcim*.8*pay,f,y,1);if(f.simsek&&i<1)L.push([f,h,f.simsek])}
 let n=0;const koy=(x,y,z,u,b,sd,a,c,T)=>{A.position.setXYZ(n,x,y,z);A.kd.setXYZW(n,u,b,sd,a);A.kr.setXYZW(n,c.r,c.g,c.b,T);n++},nab=.86+.14*Math.sin(now*1.9);
 // hale: gövdenin arkasında kalan yumuşak ışık; derinlik testi gövdeyi önde tutar
 if(zf){const c=kdKosR(zf.hale[0]),w=zf.hale[1]*nab*.86*Math.min(1.3,KD_DUMAN.guc);for(const [i,b] of [[2,1.35],[4,1.45],[9,1.05],[10,1.05]]){const e=d.bones[i];if(e)koy(e[3].x,e[3].y,e[3].z,0,b,i*1.7,i>8?w*.55:w,c,4)}}
 for(const [h,k] of S){const f=KD_KOS_FX[k.takim],c=kdKosR(f.hale[0]),m=S.length>1?2:3;for(let i=0;i<m;i++){kdKosAgiz(h,V,(i+.5)/m);koy(V.x,V.y,V.z,0,k.cls==='nin'&&!k.yay?.46:.62,i*2.3+4,f.hale[1]*nab*.70*KD_KOS_SILAH,c,4)}}
 for(const z of d.P){z.y+=s;if(z.y>=z.o)continue;const u=z.y/z.o;z.vy+=z.g*s;z.x+=(z.vx+Math.sin(now*1.7+z.s)*.04)*s;z.z+=(z.vz+Math.cos(now*1.4+z.s)*.04)*s;z.v+=z.vy*s;koy(z.x,z.v,z.z,u,z.T===0?z.b*(1+1.5*u):z.b,z.s,z.a,z.c,z.T)}
 d.m.geometry.setDrawRange(0,n);d.m.visible=n>0;A.position.needsUpdate=A.kd.needsUpdate=A.kr.needsUpdate=true;kdDumanMat.uniforms.px.value=innerHeight*.95;kdDumanMat.uniforms.t.value=now%600;
 if(L.length)kdKosSimsek(d,s,L,zf,g);else if(d.sim)d.sim.m.visible=false;
 // içten gelen ışık nabız gibi atar; pelerin ve etek hıza göre savrulur
 const u=zf&&actor.kdArmor?.skin?.material?.userData?.kdSet;if(u){u.kdSb.value=1.25+.45*Math.sin(now*2.1);if(u.kdSh&&p.cls!=='nin')u.kdSh.value+=(Math.min(1,hiz/7)-u.kdSh.value)*.08}}
/* ---- hafıza: tek tek denenen kostümler birikmez. Son kullanılan 5 zırh ve 10 silah durur, giyilmeyen eskiler ekran kartından ve bellekten silinir. ---- */
const KD_KOS_YUK=new Map(),KD_KOS_SINIR={zirh:5,silah:10};let kdKosSupurT=0;
// Renk eşi silah: biçim kaynak silahın dosyasından kendi kopyası olarak açılır, renk ve ışık dokusu takımın kendi dosyasıyla değişir.
async function kdKosEs(yukle,k,q){
 const y='assets/kostum/'+k.id,[g,r,i]=await Promise.all([yukle('assets/kostum/'+k.kay+'.glb',{...q,fresh:true}),texL.loadAsync(y+'.webp'),k.isik?texL.loadAsync(y+'_i.webp'):null]);
 g.scene.traverse(o=>{if(!o.isMesh)return;const m=o.material,e=m.map;for(const t of [r,i])if(t){t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.wrapS=e.wrapS;t.wrapT=e.wrapT;t.anisotropy=e.anisotropy;t.needsUpdate=true}m.map=r;e.dispose();m.emissiveMap?.dispose();m.emissiveMap=i;m.emissive.set(i?0xffffff:0);m.needsUpdate=true});return g}
{const o=kdLoadAsset;kdLoadAsset=async function(url,q){const k=typeof url==='string'&&url.startsWith('assets/kostum/')&&KD_KOSTUM_ID.get(url.slice(14,-4)),g=await(k?.kay?kdKosEs(o,k,q):o(url,q));if(typeof url==='string'&&url.startsWith('assets/kostum/'))KD_KOS_YUK.set(url,{g,t:now,zirh:/_(war|mag|nin|spi)\.glb$/.test(url)});return g}}
function kdKosSil(url,y){
 const id=url.slice(14,-4),k=KD_KOSTUM_ID.get(id),T=new Set(),G=new Set();KD_KOS_YUK.delete(url);for(const p of ['humanoid','static','native'])KD_ASSET_CACHE.delete(p+':'+url);KD_ARMOR_CACHE.delete(url);
 if(k){KD_TIER_W.delete(k.cls+k.no);KD_CE_W.delete(k.no);KD_NIN_SILAH.delete((k.yay?'nin_y':'nin_h')+k.no)}
 y.g.scene.traverse(o=>{if(!o.isMesh)return;G.add(o.geometry);for(const m of [].concat(o.material))for(const a in m)if(m[a]?.isTexture)T.add(m[a])});
 for(let i=csmMats.length-1;i>=0;i--){const m=csmMats[i];if(T.has(m.map)){csmMats.splice(i,1);csm?.shaders?.delete?.(m);m.dispose()}}
 for(const t of T){t.dispose();t.image?.close?.()}for(const g of G)g.dispose()}
function kdKosSupur(){
 if(now-kdKosSupurT<2)return;kdKosSupurT=now;if(KD_KOS_YUK.size<=5)return;const kul=new Set(),kos=(k,c)=>k&&kul.add('assets/kostum/'+k.id+(k.tur==='zirh'?'_'+c:'')+'.glb');
 for(const a of [me,typeof preview!=='undefined'?preview:null,...[...kdPeers.values()].map(q=>q.m)]){if(!a)continue;kul.add(a.kdArmor?.model);kul.add(a.kdArmorRequest);a.obj?.traverse?.(o=>{const m=/^kd_silah_[a-z]+([1-9]\d\d)$/.exec(o.name);if(m)kos(KD_KOSTUM_NO.get(+m[1]))})}
 for(const t of ['zirh','silah']){kos(kdKosTanim(P.kos?.[t]),P.cls);kos(kdKosTanim(kdKosDeneme?.[t]),P.cls)}for(const q of kdPeers.values())for(const t of ['zirh','silah'])kos(kdKosTanim(q.p?.kos?.[t]),q.p?.cls);
 for(const z of [true,false]){const L=[...KD_KOS_YUK].filter(([u,y])=>y.zirh===z);for(const [u,y] of L)if(kul.has(u))y.t=now;let f=L.length-KD_KOS_SINIR[z?'zirh':'silah'];for(const [u,y] of L.filter(([u,y])=>!kul.has(u)&&now-y.t>3).sort((a,b)=>a[1].t-b[1].t)){if(f--<=0)break;kdKosSil(u,y)}}}
// Kostüm malzemesi: net renk, düşük pürüz, güçlü yansıma ve takım renginde ince kenar ışığı.
{const o=kdGearLook;kdGearLook=function(root,plus,armor=false){
 const L=[];root?.traverse?.(q=>{if(!q.isMesh)return;let no=q.userData.kdNinSet?.[0]|0;for(let a=q;a&&!(no>=100);a=a===root?null:a.parent){const m=/^kd_silah_[a-z]+([1-9]\d\d)$/.exec(a.name);if(m)no=+m[1]}if(no>=100&&KD_KOSTUM_NO.has(no))for(const m of [].concat(q.material))if(m?.isMeshStandardMaterial&&!(m.transparent&&m.blending===THREE.AdditiveBlending))L.push([m,no])});
 const r=o(root,plus,armor);for(const [m] of L){const g=m.userData.kdGear,u=m.userData.kdSet;if(g){g.kdSat.value=1.10;g.kdGain.value=armor?1.24:1.18;g.kdRough.value=.74;g.kdRim.value=0;g.kdFlow.value=armor?0:.10;g.kdVein.value=0;g.kdMetal.value=0}m.envMapIntensity=(m.userData.kdEnv??1)*1.9;if(u){u.kdSb.value=armor?1.3:1.3*KD_KOS_SILAH;u.kdSd.value=.7;u.kdSk.value=.24}else if(m.emissiveMap)m.emissiveIntensity=armor?1.35:1.35*KD_KOS_SILAH}return r}}
{const o=update;update=function(dt){const r=o.apply(this,arguments);if(started&&me)try{kdKosSupur();kdKosYatir(me,dt);kdDumanTik(me,P,dt,true);for(const a of kdPeers.values())if(a.m&&a.p){kdKosYatir(a.m,dt);kdDumanTik(a.m,a.p,dt,false)}}catch(e){if(throttle('duman',20))console.warn('Kostüm dumanı',e)}return r}}
/* ---- karakter seçme ekranı: zırh ve silah kostümünün efekti orada da çalışır. Parçacıklar seçim sahnesine taşınır, dünya kamerası seçim kamerasını izler. ---- */
function kdPortreEfekt(dt){
 if(started||!preview||menuMode!=='select')return;const s=preview.kdPvKayit;if(!s)return;camera.position.copy(previewCamera.position);camera.quaternion.copy(previewCamera.quaternion);now+=dt;preview.obj.updateMatrixWorld(true);
 const ol=dead;dead=false;try{kdDumanTik(preview,s,dt,true)}finally{dead=ol}const d=preview.kdDuman;if(!d)return;for(const m of [d.m,d.sim?.m,d.ej?.m])if(m&&m.parent!==previewScene)previewScene.add(m);kdDumanMat.uniforms.px.value=innerHeight*renderer.getPixelRatio()/(2*Math.tan(THREE.MathUtils.degToRad(previewCamera.fov/2)));previewDirty=true}
{const o=menuCam;menuCam=function(dt){try{kdPortreEfekt(dt)}catch(e){if(throttle('pvefekt',20))console.warn('Seçim ekranı efekti',e)}return o.apply(this,arguments)}}
{const o=dropPreview;dropPreview=function(){if(preview)kdDumanSil(preview);return o.apply(this,arguments)}}
{const o=kdSyncPreviewArmor;kdSyncPreviewArmor=function(actor,cls){if(actor&&menuMode==='select')actor.kdPvKayit=slotsOf(ACC.user)[selSlot]||null;return o.apply(this,arguments)}}
{const o=kdRemovePeer;kdRemovePeer=function(id){kdDumanSil(kdPeers.get(id)?.m);return o.apply(this,arguments)}}
{const o=backToSelect;backToSelect=function(){kdDumanSil(me);kdKosAcik=false;return o.apply(this,arguments)}}
{const o=setPlayerClass;setPlayerClass=async function(){kdDumanSil(me);return o.apply(this,arguments)}}

/* ---- yönetim: Kostümler ---- */
TABPERM.kostum='players';TABS.splice(1,0,['kostum','Kostümler']);kdAdmTabs.push('kostum');
KD_GIVE.kostum=v=>{const it=invFree()>0&&kdKosYap(String(v));if(!it)return '';P.inv.push(it);return itemName(it)+' ('+KD_KOS_TUR[kdKosTanim(it).tur]+')'};
const kdKosAdm={cls:'',tk:'',tur:'',sec:KD_KOSTUM[0].id};
function kdKosTab(){
 const L=kdOnline();if(!L.some(x=>x[0]===kdPick))kdPick='ben';const F=kdKosAdm,o=(l,v)=>l.map(([k,n])=>'<option value="'+k+'" '+(String(k)===String(v)?'selected':'')+'>'+esc(n)+'</option>').join(''),list=KD_KOSTUM.filter(k=>(!F.cls||kdKosSinif(k,F.cls))&&(!F.tk||k.takim===F.tk)&&(!F.tur||k.tur===F.tur)),k=KD_KOSTUM_ID.get(F.sec);
 return '<div class="kd-ar"><span>Karakter</span><select data-kosf="kim">'+o(L.map(([a,n,l])=>[a,n+' · Sv. '+l]),kdPick)+'</select></div><div class="kd-ar"><span>Süzgeç</span><select data-kosf="cls">'+o([['','Bütün sınıflar'],...KD_PLAYABLE_CLASSES.map(c=>[c,CLASSES[c].n])],F.cls)+'</select><select data-kosf="tk">'+o([['','Bütün takımlar'],...Object.entries(KD_KOS_TAKIM)],F.tk)+'</select><select data-kosf="tur">'+o([['','Zırh ve silah'],['zirh','Zırh'],['silah','Silah']],F.tur)+'</select></div>'+
 '<div class="kd-kos-liste">'+list.map(q=>'<button type="button" class="'+(q.id===F.sec?'on':'')+'" data-kos-sec="'+q.id+'"><i>'+kdItemIcon({type:'kostum',kos:q.id,tier:0,plus:0,b:[]})+'</i><b>'+esc(q.ad)+'</b><small>'+KD_KOS_TAKIM[q.takim]+' · '+(q.silah||(q.tur==='binek'?'Binek':'Zırh · '+KD_KOS_CINS_AD[q.cins]))+'</small></button>').join('')+(list.length?'':'<p class="note">Bu süzgeçte kostüm yok.</p>')+'</div>'+
 (k?'<div class="kd-ar"><span>'+esc(k.ad)+'</span><button class="k-btn" data-kos-ver="'+k.id+'">Ver</button><button class="k-btn" data-kos-dene="'+k.id+'">Test kuşan</button><button class="k-btn" data-kos-soy="1">Testi bitir</button></div>':'')+
 '<div class="kd-ar"><span>Duman</span><button class="k-btn '+(KD_DUMAN.ac?'on':'')+'" data-kos-duman="1">'+(KD_DUMAN.ac?'Açık':'Kapalı')+'</button><input type="range" min="0.2" max="2" step="0.1" value="'+KD_DUMAN.guc+'" data-kos-guc="1" aria-label="Duman yoğunluğu"></div><p class="note">Test kuşan yalnız senin ekranında görünür, eşya vermez ve kaydedilmez. Duman ayarı bu bilgisayarda geçerlidir.</p>'}
{const o=admExtra;admExtra=function(t){return t==='kostum'?kdKosTab():o(t)}}
let kdKosDeneme=null;
function kdKosDene(id){const k=KD_KOSTUM_ID.get(id);if(!k||!started)return false;if(!kdKosSinif(k,P.cls)){log('Bu kostüm karakterine uygun değil.','#ff8a70');return false}kdKosDeneme??={};kdKosDeneme[k.tur]={type:'kostum',kos:id,deneme:1};if(k.tur==='binek')return true;updWeapon();kdSyncArmor(me,P.cls,kdZirhG(P));return true}
function kdKosDenemeBitir(){kdKosDeneme=null;if(me){updWeapon();kdSyncArmor(me,P.cls,kdZirhG(P))}}
// Deneme kayda ve ağa girmez: yalnız görünen eşya sorulurken araya konur.
{const z=kdZirhG;kdZirhG=function(p){return p===P&&kdKosDeneme?.zirh&&!kdCur?z({...p,kos:{...p.kos,zirh:kdKosDeneme.zirh}}):z(p)};const s=kdKosSilah;kdKosSilah=function(p){return p===P&&kdKosDeneme?.silah&&!kdCur?s({...p,kos:{...p.kos,silah:kdKosDeneme.silah}}):s(p)}}
document.addEventListener('change',e=>{const k=e.target.dataset?.kosf;if(!k||!staffCan('players'))return;if(k==='kim')kdPick=e.target.value;else kdKosAdm[k]=e.target.value;renderAdm()});
document.addEventListener('input',e=>{if(e.target.dataset?.kosGuc&&staffCan('players'))KD_DUMAN.guc=Math.max(.2,Math.min(2,+e.target.value||1))});
document.addEventListener('click',e=>{const b=e.target.closest?.('#admBd [data-kos-sec],#admBd [data-kos-ver],#admBd [data-kos-dene],#admBd [data-kos-soy],#admBd [data-kos-duman]');if(!b||!staffCan('players'))return;const d=b.dataset;
 if(d.kosSec)kdKosAdm.sec=d.kosSec;else if(d.kosVer)kdAdminDo(kdPick,'kostum',d.kosVer,kdOnline().find(x=>x[0]===kdPick)?.[1]||'Oyuncu');else if(d.kosDene)kdKosDene(d.kosDene);else if(d.kosSoy)kdKosDenemeBitir();else KD_DUMAN.ac=!KD_DUMAN.ac;renderAdm()});
/* ---- Kostüm Ustası Lale (Yelkor): silah ve zırh kombinleri bölüm bölüm; tıklanan kombin üstünde denenir. Kapanınca deneme biter. ---- */
addNpc('terzi','Kostüm Ustası Lale','Kostümler','zirh',3.4,()=>openSys('kostum'));
// Tezgâh market düzenindedir: üstte silah bölümü seçilir, her göz bir silah ile aynı takımın zırhını yan yana gösterir.
const KD_KOS_BOLUM=[['war0','Savaşçı · Tek el','war',0],['war1','Savaşçı · Çift el','war',1],['mag0','Kara Büyücü · Asa','mag',0],['nin0','Ninja · Bıçak','nin',0],['nin1','Ninja · Yay','nin',1],['spi0','Ay Işığı · Çan','spi',0]];
const kdKosDk={bolum:'',son:''},KD_KOS_SIRA=Object.keys(KD_KOS_TAKIM);
const kdKosSahip=id=>[...P.inv,...(P.depot||[]),P.kos?.zirh,P.kos?.silah,P.kos?.binek].some(q=>q?.type==='kostum'&&q.kos===id);
const kdKosBolumum=()=>{const g=P.eq.silah;return P.cls+((P.cls==='war'||P.cls==='nin')&&g&&!g.rod&&g.yay?1:0)};
// Bir bölümün kombinleri: takım sırasıyla [silah, zırh, binek].
function kdKosKombin(bolum){const b=KD_KOS_BOLUM.find(q=>q[0]===bolum)||KD_KOS_BOLUM[0];
 return KD_KOSTUM.filter(k=>k.tur==='silah'&&k.cls===b[2]&&!!k.yay===!!b[3]).sort((x,y)=>KD_KOS_SIRA.indexOf(x.takim)-KD_KOS_SIRA.indexOf(y.takim)||x.no-y.no).map(s=>[s,KD_KOSTUM.find(z=>z.tur==='zirh'&&z.takim===s.takim&&z.cins===KD_KOS_CINS[b[2]]),KD_KOSTUM.find(z=>z.tur==='binek'&&z.takim===s.takim)])}
// Denenebilir mi? Boş dönerse evet; yoksa oyuncuya gösterilecek neden.
const kdKosEngel=k=>k.tur==='binek'?'':!kdKosSinif(k,P.cls)?(k.tur==='zirh'?KD_KOS_CINS_AD[k.cins]+' karakter kostümü':(CLASSES[k.cls]?.n||'')+' silahı'):k.tur!=='silah'?(P.eq.zirh?'':'Zırhı denemek için önce bir zırh kuşan'):!P.eq.silah||P.eq.silah.rod?'Silahı denemek için önce bir silah kuşan':kdSilahUyar(k,P.eq.silah)?'':'Silahı denemek için '+k.silah.toLocaleLowerCase('tr')+' kuşan';
const kdKosSecili=()=>kdKosKombin(kdKosDk.bolum).find(q=>q[0].id===kdKosDk.son);
function kdKosKombinDene(id){const q=kdKosKombin(kdKosDk.bolum).find(x=>x[0].id===id);if(!q)return;kdKosDk.son=id;kdKosDenemeBitir();for(const k of q)if(!kdKosEngel(k))kdKosDene(k.id);renderSysBody();document.querySelector('#sysBd [data-ku="'+id+'"]')?.scrollIntoView({block:'nearest'})}
function kdKosGez(y){const L=kdKosKombin(kdKosDk.bolum),s=L.findIndex(q=>q[0].id===kdKosDk.son);kdKosKombinDene(L[(s<0?(y>0?0:L.length-1):s+y+L.length)%L.length][0].id)}
function kdKosAl(id){if(sysKind!=='kostum'||$('#wSys').hidden||dead)return false;const k=KD_KOSTUM_ID.get(id);if(!k)return false;if(kdKosSahip(id)){log(k.ad+' zaten sende.','#ffbd84');return false}if(invFree()<1||!kdCantaBos()){log('Envanterinde yeterli boş alan yok.','#ff8a70');return false}
 P.inv.push(kdKosYap(id));log(k.ad+' çantanda. Sağ tıkla kuşan.','#ffd27a');if(typeof kdIslemSes==='function')kdIslemSes('chest',.36,1.06);save();refreshWins();renderSysBody();return true}
function kdKosDukkan(){
 if(!KD_KOS_BOLUM.some(b=>b[0]===kdKosDk.bolum))kdKosDk.bolum=kdKosBolumum();const L=kdKosKombin(kdKosDk.bolum),q=kdKosSecili(),uc=L.some(x=>kdCellSpan({type:'kostum',kos:x[0].id})>2)?3:2,sim=k=>'<i data-ku-ip="'+k.id+'">'+kdItemIcon({type:'kostum',kos:k.id,tier:0,plus:0,b:[]})+(kdKosSahip(k.id)?'<u>Sende</u>':'')+'</i>';
 const neden=q?[...new Set(q.map(kdKosEngel).filter(Boolean))].join(' · '):'',al=(ne,ad,var_)=>'<button type="button" class="k-btn" data-ku-al="'+ne+'"'+(!q||var_?' disabled':'')+'>'+ad+'</button>',v=q?q.map(k=>kdKosSahip(k.id)):[0,0,0];
 return '<div class="kd-ku-ust"><select id="kdKosBolum" aria-label="Silah bölümü">'+KD_KOS_BOLUM.map(b=>'<option value="'+b[0]+'"'+(b[0]===kdKosDk.bolum?' selected':'')+'>'+b[1]+'</option>').join('')+'</select><button type="button" class="k-btn" data-ku-gez="-1">Önceki</button><button type="button" class="k-btn" data-ku-gez="1">Sonraki</button></div>'+
 '<div class="kd-dk kd-ku-tez" style="--b:'+uc+'">'+L.map(x=>'<button type="button" class="kd-ku-cift'+(x[0].id===kdKosDk.son?' on':'')+'" data-ku="'+x[0].id+'" aria-label="'+esc(KD_KOS_TAKIM[x[0].takim]+': '+x[0].ad+', zırhı ve bineği '+x[2].ad)+'"><span>'+sim(x[0])+sim(x[1])+sim(x[2])+'</span><b>'+esc(KD_KOS_TAKIM[x[0].takim])+'</b></button>').join('')+'</div>'+
 '<p class="kd-dk-not">'+(q?'<b>'+esc(KD_KOS_TAKIM[q[0].takim])+'</b><br>'+esc(q[0].ad)+', '+esc(q[1].ad)+' zırhı ve '+esc(q[2].ad)+' bineği'+(neden?'<br><em>'+esc(neden)+'.</em>':''):'Bir kombine tıkla; silahı ve zırhı üstünde, bineği yanında gör.')+'</p>'+
 '<div class="kd-dk-alt">'+al('ikisi','Kombini Al',v[0]&&v[1]&&v[2])+al('silah','Silahı Al',v[0])+al('zirh','Zırhı Al',v[1])+al('binek','Bineği Al',v[2])+'<button type="button" class="k-btn" data-ku-cikar="1"'+(kdKosDeneme?'':' disabled')+'>Kendi Görünüşüm</button><span><b>Ücretsiz</b><small>Çanta '+P.inv.length+'/'+INV_N+'</small></span></div>'}
{const o=renderSysBody;renderSysBody=function(){if(sysKind!=='kostum')return o.apply(this,arguments);if($('#wSys').hidden)return;$('#sysT').textContent='Kostüm Ustası Lale · Dükkân';const B=$('#sysBd'),y=B.querySelector('.kd-ku-tez')?.scrollTop||0;B.innerHTML=kdKosDukkan();B.querySelector('.kd-ku-tez').scrollTop=y}}
document.addEventListener('click',e=>{const b=e.target.closest?.('#sysBd [data-ku-gez],#sysBd [data-ku-cikar],#sysBd [data-ku-al],#sysBd [data-ku]');if(!b||sysKind!=='kostum')return;const d=b.dataset;
 if(d.kuGez)kdKosGez(+d.kuGez);else if(d.kuCikar){kdKosDenemeBitir();kdKosDk.son='';renderSysBody()}else if(d.kuAl){const q=kdKosSecili();if(q)for(const k of d.kuAl==='ikisi'?q.filter(k=>!kdKosSahip(k.id)):[q[{zirh:1,binek:2}[d.kuAl]||0]])if(!kdKosAl(k.id))break}else if(d.ku)kdKosKombinDene(d.ku)});
document.addEventListener('change',e=>{if(e.target.id!=='kdKosBolum'||sysKind!=='kostum')return;kdKosDk.bolum=e.target.value;kdKosDk.son='';kdKosDenemeBitir();renderSysBody();const t=$('#sysBd .kd-ku-tez');if(t)t.scrollTop=0});
{const o=kdTipTarget;kdTipTarget=function(t){const b=t?.closest?.('#sysBd [data-ku-ip]');return b?{type:'kostum',kos:b.dataset.kuIp,tier:0,plus:0,b:[],dukkan:1}:o(t)}}
new MutationObserver(()=>{const ac=!$('#wSys').hidden&&sysKind==='kostum';$('#wSys').classList.toggle('kd-ku',ac);if(!ac&&kdKosDk.acik&&kdKosDeneme)kdKosDenemeBitir();kdKosDk.acik=ac}).observe($('#wSys'),{attributes:true,attributeFilter:['hidden']});
{const o=openSys;openSys=function(k){if(k==='kostum'){kdKosDk.bolum=kdKosBolumum();kdKosDk.son=''}const r=o.apply(this,arguments);$('#wSys').classList.toggle('kd-ku',k==='kostum');kdKosDk.acik=k==='kostum';if(k!=='kostum'&&kdKosDeneme)kdKosDenemeBitir();return r}}
window.__kos={yuk:()=>[...KD_KOS_YUK.keys()].map(u=>u.slice(14,-4)),ver:id=>{const it=kdKosYap(id);P.inv.push(it);refreshWins();return P.inv.length},tak:id=>{const it=P.inv.find(q=>q.kos===id);return it?kdKosTak(it):false},cikar:kdKosCikar,ac:kdKosAc,dene:kdKosDene,soy:kdKosDenemeBitir,duman:KD_DUMAN,durum:()=>JSON.stringify({kos:kdKosPaket(P),inv:P.inv.filter(q=>q.type==='kostum').map(q=>q.kos),zirh:me?.kdArmor?.model,istek:me?.kdArmorRequest,silah:wHold?.children?.[0]?.name,wKey,binek:P.binek,at:AT?.durum||null,duman:KD_DUMAN.say})};
// NPC konuşma sistemi (288): Lale'nin karşılaması.
if(typeof KD_SOZLER==='object')KD_SOZLER.terzi=['Her yolcunun bir gölgesi, her gölgenin bir rengi vardır. Sandığımdaki takımları üzerinde dene; hangisi sana aitse kendini belli eder.','Kostümlere Bak'];
