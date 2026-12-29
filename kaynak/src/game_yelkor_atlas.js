/* Yelkor atlas and peaceful introduction. Uses the same world X/Z coordinate
   system as the terrain. No teleport, simulated kill or invented monster reward. */
const YELKOR_ATLAS=[
 {id:'koy',name:'Kızıl Hisar',x:VILLAGE.x,z:VILLAGE.z+7,type:'town',level:'Güvenli bölge',visit:25},
 {id:'guney',name:'Hisar Yokuşu',x:yelkorOut(-83,164)[0],z:yelkorOut(-83,164)[1],type:'road',level:'Köy çıkışı',visit:18},
 {id:'vadi',name:'Kızıl Vadi',x:-135,z:288,type:'field',level:'1–5',visit:32},
 {id:'bati',name:'Batı Çayırı',x:-355,z:133,type:'field',level:'5–10',visit:32},
 {id:'cam',name:'Çam Geçidi',x:-270,z:-117,type:'field',level:'10–15',visit:26},
 {id:'sogut',name:'Söğüt Ovası',x:320,z:290,type:'field',level:'15–20',visit:32},
 {id:'gumus',name:'Gümüş Kıyı',x:263,z:62,type:'field',level:'15–20',visit:30},
 ...YELKOR_FIELDS.slice(0,7).map((f,i)=>({id:'vale'+i,name:f.name,x:f.x,z:f.z,type:'field',valley:true,level:f.lvl,visit:19})),
 {id:'sazkopru',name:'Sazlık Köprüsü',x:YELKOR_BRIDGES[3].cx+32,z:190,type:'road',level:'Gümüş Irmak',visit:14},
 ...YELKOR_LANDMARKS.map(f=>({id:f.id,name:f.name,x:f.approach[0],z:f.approach[1],type:'landmark',level:f.lvl,visit:16}))
];
const atlasPoint=id=>YELKOR_ATLAS.find(f=>f.id===id);
const atlasCoord=(x,z,min=-HALF,span=SIZE,pixels=1024)=>[(x-min)/span*pixels,(z-min)/span*pixels];
const atlasUnproject=(u,v,min=-HALF,span=SIZE,pixels=1024)=>[min+u/pixels*span,min+v/pixels*span];
const atlasNear=(player,point)=>Math.hypot(player.x-point.x,player.z-point.z)<=point.visit;
function atlasRecord(player,point){
 if(!atlasNear(player,point))return false;
 player.yelkorVisits=player.yelkorVisits||{};
 if(player.yelkorVisits[point.id])return false;
 player.yelkorVisits[point.id]=true;
 return true;
}
const YELKOR_EXPLORATION=[
 {id:'ye1',name:'Hisar Kapısından Dışarı',point:'guney',gold:120,exp:90},
 {id:'ye2',name:'Vadiye İlk Adım',point:'vadi',gold:170,exp:125},
 {id:'ye3',name:'Batı Yolları',point:'bati',gold:190,exp:145},
 {id:'ye4',name:'Çamların Ardında',point:'cam',gold:220,exp:175},
 {id:'ye5',name:'Irmak Kıyısında',point:'iskele',gold:240,exp:185},
 {id:'ye6',name:'Ay Işığına Yolculuk',point:'tapinak',gold:260,exp:210},
 {id:'ye7',name:'Kapalı Geçidin Sırrı',point:'magara',gold:290,exp:220},
 {id:'ye8',name:'Surların Hatırası',point:'hisar',gold:340,exp:280}
];
const atlasPrerequisite=(p,id)=>{const i=YELKOR_EXPLORATION.findIndex(q=>q.id===id);return i<=0||!!p.q.done.includes(YELKOR_EXPLORATION[i-1].id)};
for(const q of YELKOR_EXPLORATION){const f=atlasPoint(q.point);QUEST_DEF.push({id:q.id,name:q.name,d:f.name+' bölgesini ziyaret et ve Muhtar Tolun’a dön.',ev:'visit',t:q.point,n:1,lvl:1,rw:{gold:q.gold,exp:q.exp,mats:{}}})}
QUEST_DEF.sort((a,b)=>a.lvl-b.lvl);
{const prev=qAccept;qAccept=function(id){const q=qDef(id);if(q?.ev==='visit'&&!nearNpc('muhtar')){log('Keşif görevi için Muhtar Tolun ile konuş.','#d4bb92');return}if(q?.ev==='visit'&&!atlasPrerequisite(P,id)){log('Önce önceki keşif görevini teslim et.','#d4bb92');return}prev(id);if(q?.ev==='visit'&&P.q.act[id]!==undefined){atlasWay=atlasPoint(q.t);atlasSelected=q.t;if(P.yelkorVisits?.[q.t]){qEvent('visit',q.t);atlasWay=atlasPoint('koy');save()}}}}
{const prev=renderSysBody;renderSysBody=function(){prev();if(sysKind!=='quest'||$('#wSys').hidden)return;
 for(const e of $('#sysBd').querySelectorAll('[data-qa]')){const q=qDef(e.dataset.qa);if(q?.ev==='visit'&&!atlasPrerequisite(P,q.id)){e.disabled=true;e.textContent='Önceki görev gerekli'}}
}}
/* The classic combat tutorial remains in the save data. During construction
   replace its visible tracker with genuine exploration, not a fake kill. */
{const prev=renderTut;renderTut=function(){if(!YELKOR_EMPTY)return prev();TUTEL.hidden=!started||DGS.on||navRegion(P.x,P.z)!=='yelkor';if(TUTEL.hidden)return;
 const active=YELKOR_EXPLORATION.find(q=>P.q.act[q.id]!==undefined),next=YELKOR_EXPLORATION.find(q=>!P.q.done.includes(q.id));
 if(!next){TUTEL.innerHTML='<div class="k-tt">Yelkor keşfi tamamlandı</div><div class="k-st cur"><b>Yeni içerikleri bekle</b><span>Yeni av bölgeleri ve mühürler sonraki aşamada açılacak.</span></div>';return}
 const q=active||next,f=atlasPoint(q.point),complete=active&&P.q.act[q.id]>=1,how=complete?'Muhtar Tolun’a dön ve görevi teslim et.':active?f.name+' bölgesine git.':'Muhtar Tolun’dan keşif görevi al.';
 TUTEL.innerHTML='<div class="k-tt">Keşif · '+(YELKOR_EXPLORATION.filter(q=>P.q.done.includes(q.id)).length)+'/'+YELKOR_EXPLORATION.length+'</div><div class="k-st cur"><b>'+esc(q.name)+'</b><span>'+esc(how)+'</span></div>'
}}
const ATLAS_IMAGE=new Image();ATLAS_IMAGE.src='assets/ui/yelkor-relief.webp';
let atlasWay=null,atlasSelected='koy',atlasZoom=1,atlasCenter=[0,0],atlasT=0,atlasBuildings=[];
/* Signposts are placed on safe road verges using the same collision checks,
   never in the center of the street. Real materials and existing sign model. */
const YELKOR_SIGN_POINTS=[];
const yelkorScenicReserved=(x,z,m=0)=>YELKOR_SIGN_POINTS.some(p=>Math.hypot(p[0]-x,p[1]-z)<4.5+m);
const YELKOR_WAYMARKS=[
 {road:'orchard',i:1,label:'ELMA ÇAYIRI'},{road:'willow',i:2,label:'SAZLIK KÖPRÜSÜ'},
 {road:'mill',i:1,label:'DEĞİRMEN'},{road:'hazel',i:1,label:'FINDIK DÜZÜ'},
 {road:'quarry',i:1,label:'TAŞÇI DÜZÜ'},{road:'birch',i:1,label:'HUŞ ÇAYIRI'},
 {road:'front',i:3,label:'KIZIL VADİ'},{road:'west',i:4,label:'BATI ÇAYIRI'},
 {road:'forest',i:2,label:'ÇAM GEÇİDİ'},{road:'east',i:7,label:'GÜMÜŞ KIYI'},
 {road:'meadow',i:9,label:'SÖĞÜT OVASI'},{road:'north',i:4,label:'KUZEY SIRTLARI'}
];
const YELKOR_GATE_POINTS=[];
const kdGateRoads=new Set(['front','west','forest','east','meadow','north']);
// No columns in the travel corridor: both footings and the full opening must
// pass the existing navigation and terrain checks before creating geometry.
function kdGateSite(r,i){
 for(const k of [i,i-1,i+1,i-2,i+2]){const site=kdGateSegment(r,k);if(site)return site}return null;
}
function kdGateSegment(r,i){
 const a=r.points[i],b=r.points[i+1];if(!a||!b)return null;
 const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz);if(d<10)return null;
 const nx=dz/d,nz=-dx/d,half=r.width+3.2;
 for(const u of [.48,.27,.70]){
  const x=lerp(a[0],b[0],u),z=lerp(a[1],b[1],u),posts=[-1,1].map(k=>[x+k*nx*half,z+k*nz*half]);
  if(!posts.every(([xx,zz])=>walkable(xx,zz)&&yelkorRoadClearance(xx,zz,2.55)&&!yelkorReserved(xx,zz,2)&&deckY(xx,zz)<-1e8&&Math.abs(H(xx+.8,zz)-H(xx-.8,zz))+Math.abs(H(xx,zz+.8)-H(xx,zz-.8))<1.5))continue;
  if(![-.7,0,.7].every(k=>walkable(x+k*nx*r.width,z+k*nz*r.width)&&deckY(x+k*nx*r.width,z+k*nz*r.width)<-1e8))continue;
  const top=Math.max(...[-1,-.5,0,.5,1].map(k=>H(x+k*nx*half,z+k*nz*half)));
  const low=Math.min(...posts.map(([xx,zz])=>H(xx,zz)));if(top-low>3.8)continue;
  return {x,z,half,ry:Math.atan2(dx,dz),posts,top};
 }return null;
}
function kdRegionGate(site,label,tile){
 const M=aMats(),g=new THREE.Group(),{x,z,half,ry,posts,top}=site;
 g.position.set(x,top,z);g.rotation.y=ry;scene.add(g);
 // Traditional frame, capped stone bases, carved brass diamond and layered roof.
 for(const [i,k] of [-1,1].entries()){
  const [xx,zz]=posts[i],yy=H(xx,zz)-top,px=k*half,h=6.05-yy;
  mesh(uvBox(1.14,.52,1.14,1),M.stone,px,yy+.26,0,0,g);
  mesh(uvBox(.62,h,.62,1.8),M.dark,px,yy+h/2,0,0,g);
  for(const y of [yy+.64,4.6,5.65])mesh(uvBox(.77,.16,.77,1),M.bronze,px,y,0,0,g);
  for(const sign of [-1,1]){const d=mesh(uvBox(.34,.34,.075,1),M.bronze,px,4.95,sign*.34,0,g);d.rotation.z=Math.PI/4;}
  COL.push({x:xx,z:zz,r:.78});
  YELKOR_SIGN_POINTS.push([xx,zz]);
 }
 mesh(uvBox(half*2+1.6,.48,.72,2),M.red,0,6.03,0,0,g);
 mesh(uvBox(half*2+2.25,.20,.91,2),M.fascia,0,6.41,0,0,g);
 roof3(g,half*2+1.8,1.45,6.52,1.02,.46,.32,tile,true,false);
 const w=Math.min(half*1.45,6),h=.92;
 mesh(uvBox(w+.23,h+.22,.20,1),M.dark,0,5.47,0,0,g);
 const sign=canvasT(1024,256,(c,w,h)=>{c.fillStyle='#36271c';c.fillRect(0,0,w,h);c.strokeStyle='#b29057';c.lineWidth=9;c.strokeRect(15,15,w-30,h-30);c.strokeStyle='#73583a';c.lineWidth=3;c.strokeRect(30,30,w-60,h-60);c.fillStyle='#e9d9a5';c.textAlign='center';c.textBaseline='middle';c.font='bold 94px Georgia, serif';c.fillText(label,w/2,h/2,w-105);});
 const mat=reg(new THREE.MeshStandardMaterial({map:sign,roughness:.86,metalness:0}));
 for(const side of [-1,1])mesh(new THREE.PlaneGeometry(w,h),mat,0,5.47,side*.111,side<0?Math.PI:0,g);
 YELKOR_GATE_POINTS.push({...site,label});
}
{const old=buildVillage;buildVillage=async function(){await old();YELKOR_GATE_POINTS.length=0;YELKOR_SIGN_POINTS.length=0;for(const m of YELKOR_WAYMARKS){const r=YELKOR_ROADS.find(r=>r.id===m.road),a=r.points[m.i],b=r.points[m.i+1];if(!a||!b)continue;const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz),cx=lerp(a[0],b[0],.3),cz=lerp(a[1],b[1],.3);if(d<2)continue;
 if(kdGateRoads.has(m.road)){const site=kdGateSite(r,m.i);if(site){const M=aMats();kdRegionGate(site,m.label,m.road==='forest'||m.road==='meadow'?M.tileG:m.road==='east'?M.tileB:M.tileD);continue}}
 for(const side of [-1,1]){const x=cx+side*dz/d*(r.width+4.3),z=cz-side*dx/d*(r.width+4.3),y=H(x,z);if(!walkable(x,z)||!yelkorRoadClearance(x,z,2.5)||yelkorReserved(x,z,3)||Math.abs(H(x+1,z)-y)+Math.abs(H(x,z+1)-y)>.8)continue;yelkorSigns(x,z,m.label,Math.atan2(cx-x,cz-z));YELKOR_SIGN_POINTS.push([x,z]);break}}
}}
let kdLastGate=null;
function kdGateBanner(){
 if(kdLastGate&&Math.hypot(P.x-kdLastGate.x,P.z-kdLastGate.z)>18)kdLastGate=null;
 const g=YELKOR_GATE_POINTS.find(g=>Math.hypot(P.x-g.x,P.z-g.z)<Math.min(g.half,6));
 if(g&&g!==kdLastGate){kdLastGate=g;banner(g.label.toLocaleLowerCase('tr-TR').replace(/(^|\s)\S/g,c=>c.toLocaleUpperCase('tr-TR')))}
}
{const old=buildNpcs;buildNpcs=function(){old();atlasBuildings=COL.filter(c=>Math.hypot(c.x-VILLAGE.x,c.z-VILLAGE.z)<VILLAGE.r+3&&(c.hw!=null?c.hw>=.6&&c.hd>=.6:c.r>=2.2)).map(c=>({...c}))}}
function atlasDrawBuildings(ctx,project,scale){for(const c of atlasBuildings){const [x,z]=project(c.x,c.z);if(x<-30||z<-30||x>ctx.canvas.width+30||z>ctx.canvas.height+30)continue;ctx.fillStyle='#4e4336';ctx.strokeStyle='#c7af82';ctx.lineWidth=.6;ctx.save();ctx.translate(x,z);if(c.hw!=null){ctx.rotate(-(c.ry||0));const w=c.hw*scale,h=c.hd*scale;ctx.fillRect(-w,-h,w*2,h*2);ctx.strokeRect(-w,-h,w*2,h*2)}else{ctx.beginPath();ctx.arc(0,0,c.r*scale,0,Math.PI*2);ctx.fill();ctx.stroke()}ctx.restore()}}

const atlasIsReady=()=>ATLAS_IMAGE.complete&&ATLAS_IMAGE.naturalWidth>0;
const atlasColor={town:'#e8c57c',road:'#bfcaaf',field:'#a4c69b',landmark:'#f1d7a2'};
const atlasHuntColors=['#9bd582','#b5d07b','#ddc574','#e6ad69','#df8c68','#d36e70','#b96aa1'];
const atlasMarkerColor=f=>f.kor?f.kor:f.hunt?atlasHuntColors[f.band]||atlasColor.field:atlasColor[f.type];
function atlasArrow(ctx,x,y,a,scale=1){ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI-a);ctx.scale(scale,scale);ctx.fillStyle='#fbf4e1';ctx.strokeStyle='#241b13';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(5,6);ctx.lineTo(0,3);ctx.lineTo(-5,6);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
function atlasDiamond(ctx,x,y,c,r=4){ctx.strokeStyle='#261f17';ctx.lineWidth=1.6;ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r,y);ctx.closePath();ctx.fill();ctx.stroke()}
function atlasRoads(ctx,project,scale){ctx.lineCap='round';ctx.lineJoin='round';for(const r of YELKOR_ROADS){ctx.strokeStyle='#cbb78b';ctx.lineWidth=Math.max(1,r.width*scale*1.55);ctx.beginPath();r.points.forEach(([x,z],i)=>{const a=project(x,z);i?ctx.lineTo(...a):ctx.moveTo(...a)});ctx.stroke()}
 ctx.strokeStyle='#739fa7';ctx.lineWidth=32*scale;ctx.beginPath();for(let z=-HALF;z<=HALF;z+=10){const p=project(riverX(z),z);z===-HALF?ctx.moveTo(...p):ctx.lineTo(...p)}ctx.stroke();for(const b of YELKOR_BRIDGES){ctx.strokeStyle='#e7cda1';ctx.lineWidth=2*b.w*scale;ctx.beginPath();ctx.moveTo(...project(b.cx-b.half,b.z));ctx.lineTo(...project(b.cx+b.half,b.z));ctx.stroke()}}
function atlasTerrain(ctx,centerX,centerZ,span,w){
 ctx.fillStyle='#343d30';ctx.fillRect(0,0,w,w);const minX=centerX-span/2,minZ=centerZ-span/2,project=(x,z)=>[(x-minX)*w/span,(z-minZ)*w/span];
 if(atlasIsReady()){
  const i=ATLAS_IMAGE.naturalWidth,sc=i/SIZE,sx=(minX+HALF)*sc,sy=(minZ+HALF)*sc,sw=span*sc;
  const x0=Math.max(0,sx),y0=Math.max(0,sy),x1=Math.min(i,sx+sw),y1=Math.min(i,sy+sw);
  if(x1>x0&&y1>y0)ctx.drawImage(ATLAS_IMAGE,x0,y0,x1-x0,y1-y0,(x0-sx)*w/sw,(y0-sy)*w/sw,(x1-x0)*w/sw,(y1-y0)*w/sw);
  // The baked atlas predates the valley trails.
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  for(const r of YELKOR_ROADS.slice(10)){
   ctx.beginPath();r.points.forEach(([x,z],i)=>{const p=project(x,z);i?ctx.lineTo(...p):ctx.moveTo(...p)});
   ctx.strokeStyle='#654e37';ctx.lineWidth=Math.max(2,2*r.width*w/span+.9);ctx.stroke();
   ctx.strokeStyle='#dfc699';ctx.lineWidth=Math.max(1,1.7*r.width*w/span);ctx.stroke();
  }
  ctx.restore();
 }else atlasRoads(ctx,project,w/span);
 atlasDrawBuildings(ctx,project,w/span);return project
}
function atlasMiniMarker(ctx,x,y,n,scale=1){ctx.beginPath();ctx.arc(x,y,n*scale,0,Math.PI*2);ctx.fill()}
const oldMini=drawMini;
drawMini=function(){const region=navRegion(P.x,P.z);if(region!=='yelkor'||DGS.on){oldMini();return}
 const W=180,R=90,span=220*KDMZ,prj=(x,z)=>[R+(x-P.x)*W/span,R+(z-P.z)*W/span];mm.clearRect(0,0,W,W);mm.save();mm.beginPath();mm.arc(R,R,R,0,Math.PI*2);mm.clip();atlasTerrain(mm,P.x,P.z,span,W);
 for(const n of NPCS){if(n.guard)continue;const [x,z]=prj(n.x,n.z);if(Math.hypot(x-R,z-R)>83)continue;mm.fillStyle=n.id==='seyis0'?'#f4be6b':'#e2f2b8';atlasMiniMarker(mm,x,z,2.2)}
 for(const f of YELKOR_ATLAS){if(f.type!=='landmark'&&!f.hunt&&!f.kor)continue;const [x,z]=prj(f.x,f.z);if(Math.hypot(x-R,z-R)<84)atlasDiamond(mm,x,z,f.hunt||f.kor?atlasMarkerColor(f):'#e4d0a6',f.kor?5:f.hunt?3:3.8)}
 for(const e of ents){if(e.dead||!e.huntSlot)continue;const [x,z]=prj(e.x,e.z);if(Math.hypot(x-R,z-R)>84)continue;mm.fillStyle=e.passive?'#e6d29a':'#df7968';atlasMiniMarker(mm,x,z,1.65)}
 if(atlasWay){const [x,z]=prj(atlasWay.x,atlasWay.z),d=Math.hypot(x-R,z-R),k=d>77?77/d:1;atlasDiamond(mm,R+(x-R)*k,R+(z-R)*k,'#f2b95f',5.5)}
 atlasArrow(mm,R,R,face);mm.fillStyle='#f3e2c0';mm.font='bold 11px Georgia';mm.textAlign='center';mm.fillText('K',R,12);mm.restore();
};
const mini=$('#mmc');mini.title='Yelkor dünya haritası (M)';mini.tabIndex=0;mini.setAttribute('role','button');mini.setAttribute('aria-label','Dünya haritasını aç');
function atlasOpen(){if(!started||dead)return;if(navRegion(P.x,P.z)==='sakura')return sakuraMenu();if(navRegion(P.x,P.z)!=='yelkor'||DGS.on){log('Bu bölge için ayrı dünya haritası henüz hazırlanmadı.','#cdbd9e');return}NPC_OPEN=null;atlasZoom=1;atlasCenter=[0,0];if(!$('#wSys').hidden&&sysKind==='atlas'){$('#wSys').hidden=true;return}openSys('atlas')}
mini.addEventListener('click',atlasOpen);mini.addEventListener('keydown',e=>{if(e.code==='Enter'||e.code==='Space'){e.preventDefault();e.stopPropagation();atlasOpen()}});
addEventListener('keydown',e=>{if(e.code==='KeyM'&&started&&!typing(e)&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();atlasOpen()}},true);
function atlasSelect(id){const f=atlasPoint(id);if(!f)return;atlasSelected=id;atlasRenderSelection()}
function atlasRenderSelection(){const f=atlasPoint(atlasSelected),el=$('#ka-info');if(!el||!f)return;el.innerHTML='<b>'+esc(f.name)+'</b><small>'+esc(f.type==='field'||f.type==='landmark'?(f.hunt?'Sv. ':f.type==='landmark'?'Planlanan Sv. ':'')+f.level:f.level)+' · '+(P.yelkorVisits?.[f.id]?'Keşfedildi':'Henüz keşfedilmedi')+'</small><button class="mb" data-atlas-way="'+f.id+'">Haritada işaretle</button>'}
function atlasDraw(){const c=$('#ka-map');if(!c)return;const ctx=c.getContext('2d'),w=c.width,span=SIZE/atlasZoom,[cx,cz]=atlasCenter,project=atlasTerrain(ctx,cx,cz,span,w);
 const [vx,vz]=project(VILLAGE.x,VILLAGE.z);ctx.textBaseline='middle';ctx.textAlign='center';ctx.font='bold 15px Georgia';ctx.strokeStyle='#29251c';ctx.lineWidth=3.5;ctx.strokeText('YELKOR',vx,vz-16);ctx.fillStyle='#fff1cf';ctx.fillText('YELKOR',vx,vz-16);
 for(const f of YELKOR_ATLAS){const [x,z]=project(f.x,f.z);if(x<0||z<0||x>w||z>w)continue;atlasDiamond(ctx,x,z,atlasSelected===f.id?'#fff5dc':atlasMarkerColor(f),atlasSelected===f.id?7:f.hunt?3.5:5);if((atlasZoom>1&&!f.hunt)||f.type==='town'||atlasSelected===f.id){ctx.font='11px Georgia';ctx.strokeStyle='#211c17';ctx.lineWidth=3;ctx.strokeText(f.name,x,z+15);ctx.fillStyle='#f8e9cb';ctx.fillText(f.name,x,z+15)}}
 if(atlasWay){const [x,z]=project(atlasWay.x,atlasWay.z);ctx.strokeStyle='#eeb969';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,z,12,0,Math.PI*2);ctx.stroke()}
 if(navRegion(P.x,P.z)==='yelkor'&&!DGS.on){const [x,z]=project(P.x,P.z);atlasArrow(ctx,x,z,face,1.35)}
}
function atlasRender(){const el=$('#sysBd');$('#sysT').textContent='Yelkor · Dünya Haritası';el.innerHTML='<div class="ka-layout"><div class="ka-mapwrap"><canvas id="ka-map" width="720" height="720" aria-label="Yelkor haritası"></canvas><div class="ka-ctrl"><button class="mb sm" data-atlas-zoom="-1">−</button><button class="mb sm" data-atlas-zoom="1">+</button><button class="mb sm" data-atlas-center="1">Konumum</button></div><span class="ka-north">K</span></div><div class="ka-list"><div id="ka-info"></div><button class="mb sm" data-atlas-clear="1">İşareti kaldır</button><div class="ka-place-list">'+[...YELKOR_ATLAS].sort((a,b)=>Number(!!b.kor)-Number(!!a.kor)).map(f=>'<button class="ka-place" data-atlas-point="'+f.id+'"><i style="--mark:'+atlasMarkerColor(f)+'"></i><span>'+esc(f.name)+'</span><small>'+esc(f.level)+'</small></button>').join('')+'</div></div></div><div class="ka-foot"><span>İşaretler yön gösterir; otomatik ışınlanma yapılmaz.</span><span>1.400 × 1.400 m</span></div>';
 const canvas=$('#ka-map');canvas.addEventListener('click',e=>{const rc=canvas.getBoundingClientRect(),x=(e.clientX-rc.left)/rc.width*canvas.width,y=(e.clientY-rc.top)/rc.height*canvas.height,span=SIZE/atlasZoom;
 const wx=atlasCenter[0]-span/2+x/canvas.width*span,actualZ=atlasCenter[1]-span/2+y/canvas.height*span;
 const candidates=YELKOR_ATLAS.map(f=>({f,d:Math.hypot(f.x-wx,f.z-actualZ)})).sort((a,b)=>a.d-b.d);if(candidates[0].d<span*22/canvas.width){atlasSelect(candidates[0].f.id);atlasDraw()}});
 atlasRenderSelection();atlasDraw()
}
{const prev=renderSysBody;renderSysBody=function(){if(sysKind==='atlas'&&!$('#wSys').hidden){atlasRender();return}prev()}}
document.addEventListener('click',e=>{if(sysKind!=='atlas'||$('#wSys').hidden)return;const b=e.target.closest('[data-atlas-point],[data-atlas-way],[data-atlas-clear],[data-atlas-zoom],[data-atlas-center]');if(!b)return;
 if(b.dataset.atlasPoint){atlasSelect(b.dataset.atlasPoint)}
 if(b.dataset.atlasWay){const f=atlasPoint(b.dataset.atlasWay);if(f){atlasWay=f;log(f.name+' haritada işaretlendi.','#f1cf91')}}
 if(b.dataset.atlasClear)atlasWay=null;
 if(b.dataset.atlasZoom){atlasZoom=clamp(atlasZoom+(+b.dataset.atlasZoom),1,4);const f=atlasPoint(atlasSelected);atlasCenter=atlasZoom===1?[0,0]:[f.x,f.z]}
 if(b.dataset.atlasCenter){atlasZoom=3;atlasCenter=[P.x,P.z]}
 atlasDraw()
});
{const prev=update;update=function(dt){prev(dt);if(!started||dead||DGS.on||PAUSED||PAUSED_LD||!window.__ready)return;atlasT+=dt;if(atlasT<.4)return;atlasT=0;
 if(navRegion(P.x,P.z)==='yelkor'){kdGateBanner();let found=false;for(const f of YELKOR_ATLAS){if(atlasRecord(P,f)){found=true;log('Keşfedildi: '+f.name,'#d2c69a')}if(atlasNear(P,f)||P.yelkorVisits?.[f.id]){const q=YELKOR_EXPLORATION.find(q=>q.point===f.id);if(q&&P.q.act[q.id]===0){qEvent('visit',f.id);atlasWay=atlasPoint('koy');save()}}}
 if(found){save();if(sysKind==='atlas'&&!$('#wSys').hidden)atlasRenderSelection()}}
 if(!$('#wSys').hidden&&sysKind==='atlas')atlasDraw()
}}
{const prev=updHud;updHud=function(){prev();if(atlasWay&&navRegion(P.x,P.z)==='yelkor'&&!DGS.on){const d=Math.round(Math.hypot(atlasWay.x-P.x,atlasWay.z-P.z));$('#pos').textContent+=' · '+atlasWay.name+' '+d+' m'}}}
{const prev=enterWorld;enterWorld=async function(...a){atlasWay=null;kdLastGate=null;atlasSelected='koy';return prev.apply(this,a)}}
