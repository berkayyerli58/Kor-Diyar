/* Yelkor harita revizyonu. Binalar ve NPC'lerin işlevleri korunur. */
const YELKOR_EMPTY=true;
const YELKOR_STABLE={angle:.60,center:ANG(62,.60),halfW:15,halfD:17};
function yelkorStableLocal(x,z){const a=YELKOR_STABLE.angle,[cx,cz]=YELKOR_STABLE.center,dx=x-cx,dz=z-cz;return [dx*Math.cos(a)-dz*Math.sin(a),dx*Math.sin(a)+dz*Math.cos(a)]}
function yelkorStableReserved(x,z,extra=0){const [u,v]=yelkorStableLocal(x,z);return Math.abs(u)<YELKOR_STABLE.halfW+extra&&Math.abs(v)<YELKOR_STABLE.halfD+extra+5}
function yelkorStablePoint(u,v){const a=YELKOR_STABLE.angle,[cx,cz]=YELKOR_STABLE.center;return[cx+u*Math.cos(a)+v*Math.sin(a),cz-u*Math.sin(a)+v*Math.cos(a)]}
function yelkorStableYard(){
 const M=aMats(),a=YELKOR_STABLE.angle,W=YELKOR_STABLE.halfW,D=YELKOR_STABLE.halfD;
 // spacious resting/training paddock with unobstructed 9m opening toward the plaza.
 const fence=(p1,p2)=>{const L=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]),steps=Math.ceil(L/3);const ang=Math.atan2(p2[0]-p1[0],p2[1]-p1[1]);for(let i=0;i<=steps;i++){const t=i/steps,x=lerp(p1[0],p2[0],t),z=lerp(p1[1],p2[1],t),y=H(x,z);mesh(uvBox(.18,1.55,.18,1),M.wood,x,y+.7,z,0);COL.push({x,z,r:.22});if(i<steps){const t2=(i+.5)/steps,x2=lerp(p1[0],p2[0],t2),z2=lerp(p1[1],p2[1],t2),y2=H(x2,z2);for(const h of [.55,1.08])mesh(uvBox(.12,.16,L/steps+.05,1),M.wood,x2,y2+h,z2,ang);COL.push({x:x2,z:z2,hw:.3,hd:L/steps/2+.04,ry:ang})}}};
 // Back side left open to stable door; front side has a generous opening.
 for(const s of [-1,1]){fence(yelkorStablePoint(s*W,-D),yelkorStablePoint(s*W,D-7));fence(yelkorStablePoint(s*W,-D),yelkorStablePoint(s*4.5,-D))}
 // water trough and hitching posts on sides, outside central route.
 for(const s of [-1,1]){const [x,z]=yelkorStablePoint(s*11,1);const y=H(x,z);mesh(uvBox(1.5,.65,3.1,1),M.wood,x,y+.32,z,a);mesh(uvBox(1.2,.07,2.7,1),M.dark,x,y+.62,z,a);COL.push({x,z,hw:.9,hd:1.65,ry:a})}
}
// All merchants inhabit the open center square, faced toward the plaza.
const YELKOR_SERVICES=['demirci','tuccar','simyaci','silahci','zirhci','depocu','muhtar','ustasi'];
for(let i=0;i<YELKOR_SERVICES.length;i++){
 const n=NPCS.find(n=>n.id===YELKOR_SERVICES[i]);if(!n)continue;
 const a=.36+(i>=6?i+1:i)*Math.PI*2/9,[x,z]=ANG(14,a);n.x=x;n.z=z;n.f=Math.atan2(VILLAGE.x-x,VILLAGE.z-z);
}
{
 const n=NPCS.find(n=>n.id==='seyis0');if(n){const [x,z]=yelkorStablePoint(-8,-7);n.x=x;n.z=z;n.f=Math.atan2(VILLAGE.x-x,VILLAGE.z-z);n.n='Seyis Gül';n.r='Binekler · Ahır ve eğitim alanı'}
}
// The map is a clean construction stage. Do not mutate configuration or save data:
 // old definitions remain available for future content and internal dungeon waves.
{
 const old=syncCounts;syncCounts=function(){if(!YELKOR_EMPTY)return old();for(const e of ents.slice())if(!e.dg)removeEnt(e)};
 const boss=spawnBoss;spawnBoss=function(t,...a){if(YELKOR_EMPTY&&t!=='zindan')return null;return boss(t,...a)};
}
const yelkorQuestPaused=q=>YELKOR_EMPTY&&!q.yelkorStarter&&['kill','seal','boss','collect'].includes(q.ev);
{
 const old=qAccept;qAccept=function(id){const q=qDef(id);if(q&&yelkorQuestPaused(q)){log('Yelkor savaş görevleri yeni yaratıklar eklenene kadar beklemede.','#d9b47c');return}return old(id)};
 const render=renderSysBody;renderSysBody=function(){
  if(sysKind==='guide'&&!$('#wSys').hidden){
   $('#sysT').textContent='Yelkor · Av rehberi';
   const el=$('#sysBd');
   el.innerHTML='<p class="note">Seviye farkı 5 veya daha az olan yaratıkları avla. Seriyi sürdürmek için 18 saniye içinde bir av daha tamamla. Her 5 avda +%5 TP kazanırsın. En yüksek bonus %15. Koruyucular ve bölge patronları seriye sayılmaz.</p>'+
    '<p class="note">Tavşanlar ve geyikler yaklaşınca ürker. Ormanın derinliklerinde yaban domuzları birbirini savunabilir.</p><details><summary>Av rehberi · Seviye 1–25</summary>'+
    HUNT_TYPES.map(([id,name,,lvl])=>'<div class="gr"><b>Sv. '+lvl+' · '+esc(name)+'</b><small>'+esc(HUNT_BANDS[YELKOR_STARTERS[id].band].name)+'</small></div>').join('')+
    '</details><h4>Nadir orman hayvanları · +%20 temel TP</h4>'+
    KD_WILD_KIN.map(([id,name,,lvl],i)=>'<div class="gr"><b>'+esc(name)+'</b><small> · Sv. '+lvl+' · '+esc(HUNT_BANDS[i].name)+'</small></div>').join('')+
    '<h4>Kor Taşları</h4><p class="note">3, 5, 8, 10, 13, 15, 18, 20 ve 25. seviyelerde dörder taş var. Vurdukça çatlakları açılır, koruyucuları çıkar. İkiz, Taçlı ve Kadim taşlar %15 daha fazla TP verir. M ile haritayı aç, Z ile ganimeti topla.</p>'+
    '<button class="mb" id="kdNearestKor">Seviyeme uygun taşı işaretle</button>'+
    '<h4>Keşif alanları</h4>'+YELKOR_FIELDS.map(f=>'<div class="gr"><b>'+esc(f.name)+'</b><small> · Sv. '+esc(f.lvl||'1–25')+'</small></div>').join('');
   $('#kdNearestKor').onclick=()=>{
    const score=e=>Math.abs(cfgOf(e).lvl-P.lvl)*3000+d2(e);
    const stone=ents.filter(e=>e.korKey&&!e.dead&&!(e.x>1150)).sort((a,b)=>score(a)-score(b))[0];
    if(!stone||DGS.on||navRegion(P.x,P.z)!=='yelkor'){log('Yelkor’da ulaşılabilir Kor Taşı bulunamadı.','#dfb985');return}
    atlasWay=atlasPoint(stone.korKey);atlasSelected=stone.korKey;
    log(cfgOf(stone).name+' işaretlendi · '+Math.round(d2(stone))+' m','#ffd285');
    $('#wSys').hidden=true;
   };
   return
  }
  render();
  if(sysKind==='quest'&&!$('#wSys').hidden){for(const e of $('#sysBd').querySelectorAll('[data-qa]')){const q=qDef(e.dataset.qa);if(q&&yelkorQuestPaused(q)){e.disabled=true;e.textContent='Beklemede'}}const note=document.createElement('p');note.className='note';note.textContent='Yelkor 1–25 av görevleri açık; eski savaş görevleri beklemede.';$('#sysBd').prepend(note)}
 };
 const tut=renderTut;renderTut=function(){const t=tutCur();if(t&&YELKOR_EMPTY&&['kill','pick','seal'].includes(t.ev)){TUTEL.hidden=!started||DGS.on;TUTEL.innerHTML='<div class="k-tt">Yelkor · Keşif</div><div class="k-st cur"><b>Vadiye in</b><span>Güney kapısından yeni yolları ve köprüleri keşfet. Savaş görevleri yeni canavarlarla açılacak.</span></div>';return}return tut()}
}
window.__yelkor=()=>({village:VILLAGE,bridges:BRS.map(({cx,z,half,w})=>({cx,z,half,w})),openWorld:ents.filter(e=>!e.dg).length,npcs:NPCS.filter(n=>YELKOR_SERVICES.includes(n.id)||n.id==='seyis0').map(({id,x,z,f})=>({id,x,z,f})),zones:YELKOR_FIELDS.map(({name,x,z})=>({name,x,z})),spawn:{x:SPAWN.x,z:SPAWN.z,y:gY(SPAWN.x,SPAWN.z)}});
