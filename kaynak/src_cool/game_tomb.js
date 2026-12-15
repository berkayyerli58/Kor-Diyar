/* =================== KADİM FİRAVUN MEZARI — 31 odalı yer altı zindanı ===================
   6×5 oda ızgarası (30 m hücre) + kuzeyde Amonkar'ın altın sütunlu mezar salonu. Odalar tohumlu rastgele
   bir yayılan ağaçla bağlanır (+ ek döngüler); her giriş yeni muhafızlarla başlar. Hazine odası Mezar Anahtarı ister. */
{const _H=H;H=function(x,z){if(inKT(x,z))return KT.y;return _H(x,z)}}
function kColHit(x,z,pad=0){const L=colGrid().get(Math.floor(x/16)*4096+Math.floor(z/16));if(!L)return false;for(const c of L){const dx=x-c.x,dz=z-c.z;
  if(c.hw!=null){const co=Math.cos(c.ry||0),si=Math.sin(c.ry||0);const ax=co*dx-si*dz,az=si*dx+co*dz;if(Math.abs(ax)<c.hw+pad&&Math.abs(az)<c.hd+pad)return true}else if(dx*dx+dz*dz<(c.r+pad)*(c.r+pad))return true}return false}
{const _w=walkable;walkable=function(x,z){if(inKT(x,z))return !kColHit(x,z,.35);return _w(x,z)}}
{const _s=inSafe;inSafe=function(){if(inKT(P.x,P.z))return false;return _s()}}
{const _zn=zoneName;zoneName=function(){if(inKT(P.x,P.z))return P.z-KT.z>75?'Amonkar\'ın Mezar Salonu':'Kadim Firavun Mezarı';return _zn()}}
const TOMB={rooms:[],links:new Set(),start:[2,0],mobs:[],chest:null,opened:false};
const tRoom=(i,j)=>[KT.x+(i-2.5)*KT.cell,KT.z+(j-2)*KT.cell];
function tombLayout(){let sd=917;const rr=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};const nx=KT.nx,nz=KT.nz,seen=new Set(),key=(i,j)=>i+','+j,lk=(a,b)=>[a,b].sort().join('|');
 const st=[[2,0]];seen.add('2,0');const depth={'2,0':0};
 while(st.length){const [i,j]=st[st.length-1];const nb=[[i+1,j],[i-1,j],[i,j+1],[i,j-1]].filter(([a,b])=>a>=0&&b>=0&&a<nx&&b<nz&&!seen.has(key(a,b)));
  if(!nb.length){st.pop();continue}const [a,b]=nb[Math.floor(rr()*nb.length)];seen.add(key(a,b));depth[key(a,b)]=depth[key(i,j)]+1;TOMB.links.add(lk(key(i,j),key(a,b)));st.push([a,b])}
 for(let k=0;k<7;k++){const i=Math.floor(rr()*(nx-1)),j=Math.floor(rr()*nz);TOMB.links.add(lk(key(i,j),key(i+1,j)))}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)TOMB.rooms.push({i,j,d:depth[key(i,j)],t:'',x:tRoom(i,j)[0],z:tRoom(i,j)[1]});
 const far=TOMB.rooms.filter(r=>!(r.i===2&&r.j===0)).sort((a,b)=>b.d-a.d);far[3].t='treasure';
 const th=['crypt','hall','urns','shrine','collapsed','crypt','hall','urns'];TOMB.rooms.forEach((r,n)=>{if(!r.t)r.t=r.i===2&&r.j===0?'start':th[(r.i*3+r.j*5+n)%th.length]});return rr}
function buildTomb(){const D=dMats();const rr=tombLayout();const C=KT.cell,hw=C/2,WH=8,WT=1.6;
 const fl=blockSet(0xa88a60,'#3a2c1c',512,4,4);const fm=reg(new THREE.MeshStandardMaterial({map:fl.map.clone(),normalMap:fl.normalMap.clone(),roughness:.85}));fm.map.repeat.set(36,44);fm.normalMap.repeat.set(36,44);fm.map.needsUpdate=fm.normalMap.needsUpdate=true;
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,240),fm);floor.rotation.x=-Math.PI/2;floor.position.set(KT.x,KT.y,KT.z+30);floor.receiveShadow=true;scene.add(floor);
 const wallM=D.sandD,glyM=reg(new THREE.MeshStandardMaterial({map:D.sandL.map,color:0xd8c090,emissive:0xffc050,emissiveMap:ktex('glyph'),emissiveIntensity:.35,roughness:.9}));
 const seg=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0);if(L<.5)return;const cx=(x0+x1)/2,cz=(z0+z1)/2,ry=Math.atan2(x1-x0,z1-z0);const g=new THREE.Group();g.position.set(cx,KT.y,cz);g.rotation.y=ry;scene.add(g);
  dBox(g,WT,WH,L,wallM,0,WH/2,0,3);dBox(g,WT+.5,.5,L+.2,D.sandL,0,WH+.25,0,2);if(L>8&&rr()<.5){const p=mesh(new THREE.PlaneGeometry(Math.min(8,L-3),4),glyM,WT/2+.03,3.6,0,Math.PI/2,g);const p2=mesh(new THREE.PlaneGeometry(Math.min(8,L-3),4),glyM,-WT/2-.03,3.6,0,-Math.PI/2,g)}
  COL.push({x:cx,z:cz,hw:WT/2+.1,hd:L/2,ry})};
 const wall=(x0,z0,x1,z1,door)=>{if(!door){seg(x0,z0,x1,z1);return}const mx=(x0+x1)/2,mz=(z0+z1)/2,L=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/L,uz=(z1-z0)/L,g=3.2;seg(x0,z0,mx-ux*g,mz-uz*g);seg(mx+ux*g,mz+uz*g,x1,z1);
  const lg=new THREE.Group();lg.position.set(mx,KT.y,mz);lg.rotation.y=Math.atan2(ux,uz);scene.add(lg);dBox(lg,WT+.6,1.4,g*2+1.6,D.sandL,0,WH-.7,0,2);for(const s of [-1,1])mesh(new THREE.CylinderGeometry(.55,.65,WH-1.4,12),D.sandL,0,(WH-1.4)/2,s*(g+.2),0,lg)};
 const has=(a,b)=>TOMB.links.has([a,b].sort().join('|'));
 for(const r of TOMB.rooms){const {i,j,x,z}=r;const k=i+','+j;
  if(i===0)wall(x-hw,z-hw,x-hw,z+hw,false);if(j===0)wall(x-hw,z-hw,x+hw,z-hw,false);
  wall(x+hw,z-hw,x+hw,z+hw,i<KT.nx-1&&has(k,(i+1)+','+j));wall(x-hw,z+hw,x+hw,z+hw,j<KT.nz-1?has(k,i+','+(j+1)):i===2);
  for(const sx of [-1,1])for(const sz of [-1,1])mesh(new THREE.CylinderGeometry(1.1,1.3,WH+.6,10),D.sandL,x+sx*hw,KT.y+(WH+.6)/2,z+sz*hw,0,null);
  tombRoom(r,rr,D)}
 // Amonkar'ın mezar salonu (kuzey)
 const hz0=KT.z+75,hz1=KT.z+140,hx=32;wall(KT.x-hx,hz0,KT.x-hx,hz1,false);wall(KT.x+hx,hz0,KT.x+hx,hz1,false);wall(KT.x-hx,hz1,KT.x+hx,hz1,false);
 const gold=KMATS.gold();reg(gold);for(const s of [-1,1])for(let k=0;k<6;k++){const x=KT.x+s*18,z=hz0+8+k*9.5;mesh(new THREE.CylinderGeometry(1.4,1.6,12,16),D.sandL,x,KT.y+6,z,0,null);mesh(new THREE.CylinderGeometry(2,1.4,1.4,16),gold,x,KT.y+12.4,z,0,null);mesh(new THREE.CylinderGeometry(1.8,1.8,.6,16),D.sandD,x,KT.y+.3,z,0,null);COL.push({x,z,r:1.8})}
 const ty=new THREE.Group();ty.position.set(KT.x,KT.y,hz1-7);scene.add(ty);for(let k=0;k<4;k++)dBox(ty,16-k*2.4,.5,6-k*.8,D.sandL,0,.25+k*.5,-k*.3,2);dBox(ty,4,5,2,gold,0,4.2,-1.8,1);dBox(ty,4.6,.6,3,gold,0,2.3,-.6,1);
 for(const s of [-1,1]){const st=new THREE.Group();st.position.set(KT.x+s*10,KT.y,hz1-5);scene.add(st);dBox(st,3,1.5,3,D.sandD,0,.75,0,1);KD.hallStatues=(KD.hallStatues||[]);KD.hallStatues.push([st,s])}
 // ışık kaynakları: oda başına mangal + nokta ışık (ışık havuzu en yakınları yakar)
 for(const r of TOMB.rooms)tBrazier(r.x+9,r.z+9);for(const s of [-1,1])for(let k=0;k<3;k++)tBrazier(KT.x+s*26,hz0+12+k*20);
 // çıkış geçidi (başlangıç odası)
 const [sx,sz]=tRoom(2,0);const pg=new THREE.Group();pg.position.set(sx,KT.y,sz-11);scene.add(pg);for(const s of [-1,1])dBox(pg,1.2,6,1.2,D.sandL,s*2.6,3,0,1);dBox(pg,6.6,1,1.6,gold,0,6.4,0,1);
 const glow=canvasT(64,128,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,4,w/2,h/2,h/2);g.addColorStop(0,'rgba(255,240,200,1)');g.addColorStop(.5,'rgba(255,190,80,.7)');g.addColorStop(1,'rgba(200,120,20,0)');c.fillStyle=g;c.fillRect(0,0,w,h)});
 const gp=new THREE.Mesh(new THREE.PlaneGeometry(4,5.6),new THREE.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));gp.position.y=3;pg.add(gp);TOMB.exit=[sx,sz-11,gp];
 TOMB.built=true}
function tBrazier(x,z){const D=dMats();const g=new THREE.Group();g.position.set(x,KT.y,z);scene.add(g);mesh(new THREE.CylinderGeometry(.25,.35,1.6,8),D.bronze,0,.8,0,0,g);mesh(new THREE.CylinderGeometry(.8,.4,.6,12),D.bronze,0,1.8,0,0,g);mesh(new THREE.SphereGeometry(.55,10,8),D.fire,0,2.2,0,0,g);
 const l=new THREE.PointLight(0xff9a40,14,22,1.6);l.position.set(x,KT.y+3,z);scene.add(l);FIRES.push(l);COL.push({x,z,r:.8});(KD.fires=KD.fires||[]).push([x,KT.y+2.3,z])}
function tombRoom(r,rr,D){const {x,z,t}=r;const gold=KMATS.gold();
 const sarc=(px,pz,ry)=>{const g=new THREE.Group();g.position.set(px,KT.y,pz);g.rotation.y=ry;scene.add(g);dBox(g,1.6,1,3.4,D.sandD,0,.5,0,1);const lid=new THREE.CylinderGeometry(.85,.85,3.4,12,1,false,0,Math.PI);lid.rotateX(Math.PI/2);lid.rotateZ(-Math.PI/2);lid.scale(.95,.45,1);mesh(lid,D.sandL,0,1,0,0,g);mesh(new THREE.SphereGeometry(.35,10,8),gold,0,1.35,1.2,0,g);COL.push({x:px,z:pz,hw:1,hd:1.9,ry})};
 const urn=(px,pz,s=1)=>{const pts=[];for(let k=0;k<=10;k++){const v=k/10;pts.push(new THREE.Vector2((.25+Math.sin(v*Math.PI)*.35-(v>.85?(v-.85)*1.2:0))*s,v*1.2*s))}mesh(new THREE.LatheGeometry(pts,12),rr()<.3?gold:aMats().cob||D.sandD,px,KT.y,pz,0,null)};
 if(t==='crypt'){for(const s of [-1,1])for(const q of [-1,1])sarc(x+s*6,z+q*5,0)}
 else if(t==='hall'){for(const s of [-1,1])for(const q of [-1,1]){mesh(new THREE.CylinderGeometry(.9,1,7,12),D.sandL,x+s*6,KT.y+3.5,z+q*6,0,null);COL.push({x:x+s*6,z:z+q*6,r:1.1})}}
 else if(t==='urns'){for(let k=0;k<14;k++){const a=rr()*6.28,d=8+rr()*4;urn(x+Math.cos(a)*d,z+Math.sin(a)*d,.7+rr()*.6)}}
 else if(t==='shrine'){const g=new THREE.Group();g.position.set(x,KT.y,z+7);scene.add(g);dBox(g,6,1,3,D.sandD,0,.5,0,1);dBox(g,2.2,4.5,1.2,D.sandL,0,3.2,0,1);mesh(new THREE.SphereGeometry(.9,14,10),gold,0,6.2,0,0,g);COL.push({x,z:z+7,hw:3,hd:1.6,ry:0})}
 else if(t==='collapsed'){for(let k=0;k<6;k++){const b=dBox(null,1.4+rr()*2,1+rr(),1.4+rr()*2,D.sandL,x+(rr()-.5)*16,KT.y+.5,z+(rr()-.5)*16,1);b.rotation.y=rr()*3;b.rotation.z=(rr()-.5)*.4;COL.push({x:b.position.x,z:b.position.z,r:1.3})}
  const c=mesh(new THREE.CylinderGeometry(.9,1,9,12),D.sandL,x+3,KT.y+.9,z-2,0,null);c.rotation.z=Math.PI/2;c.rotation.y=.6;COL.push({x:x+3,z:z-2,hw:4.5,hd:1,ry:.6})}
 else if(t==='treasure'){for(let k=0;k<10;k++){const a=k/10*6.28;mesh(new THREE.CylinderGeometry(.6,.6,.12+rr()*.4,14),gold,x+Math.cos(a)*5,KT.y+.1,z+Math.sin(a)*5,0,null)}
  const g=new THREE.Group();g.position.set(x,KT.y,z);scene.add(g);dBox(g,2,1.1,1.3,aMats().plank||D.sandD,0,.55,0,1);dBox(g,2.1,.5,1.4,gold,0,1.3,0,1);TOMB.chest=[x,z];COL.push({x,z,hw:1.1,hd:.8,ry:0})}
 // yer kumu ve kemikler
 for(let k=0;k<3;k++){const s=new THREE.SphereGeometry(1.5+rr()*2,10,6,0,6.283,0,Math.PI/2);s.scale(1,.18,1);mesh(s,D.sandL,x+(rr()-.5)*20,KT.y-.05,z+(rr()-.5)*20,0,null)}}
// muhafızlar: oda derinliğine göre güçlenir; her girişte yenilenir
function tombSpawn(){for(const e of TOMB.mobs)if(ents.includes(e))removeEnt(e);TOMB.mobs.length=0;TOMB.opened=false;
 const tiers=[['iskelet','mumya'],['mumya','iskelet','anubis'],['anubis','tmuhafiz','mumya'],['tmuhafiz','anubis','iblis']];
 for(const r of TOMB.rooms){if(r.t==='start')continue;const tier=tiers[Math.min(3,Math.floor(r.d/3))];const n=r.t==='treasure'?3:2+(r.d%2);
  for(let k=0;k<n;k++){const ty=tier[(k+r.i)%tier.length];const a=k/n*6.28+r.j,x=r.x+Math.cos(a)*6,z=r.z+Math.sin(a)*6;const e=spawnMob(ty,true,x,z);e.tomb=1;TOMB.mobs.push(e)}}
 const b=ents.find(e=>e.kind==='boss'&&e.type==='amonkar');if(b&&b.dead)b.rT=Math.min(b.rT,1)}
DEST.mezar={n:'Kadim Firavun Mezarı',sub:'Zindan · 31 oda · Sv. 25–30',x:()=>tRoom(2,0)[0],z:()=>tRoom(2,0)[1]-4};
DEST.mezarout={n:'Kumhisar Çölü',sub:'Antik Tapınak',x:()=>KH.tombNpc?KH.tombNpc[0]+3:KH.x,z:()=>KH.tombNpc?KH.tombNpc[1]+3:KH.z};
async function enterTomb(){if(P.lvl<25&&!staffCan('tp')){log('Kadim Firavun Mezarı\'na girmek için en az 25. seviye olmalısın.','#ff9a70');return}await teleportTo('mezar');tombSpawn();banner('Kadim Firavun Mezarı',false);log('Mezarın derinliklerinde Amonkar bekliyor. Hazine odası için Mezar Anahtarı gerekir.','#f3d36a')}
{const _bw=buildWorld2;buildWorld2=async function(){await _bw();try{buildTomb()}catch(e){console.warn('tomb',e)}
  const b=NPCS.find(q=>q.id==='bekci');if(b){b.n='Mezar Bekçisi Sefer';b.r='Kadim Firavun Mezarı (Sv. 25)';b.open=()=>enterTomb()}}}
// salon heykelleri (insansı model yüklenince altın firavun heykelleri)
{const _bn=buildNpcs;buildNpcs=function(){try{if(KD.hallStatues&&KHUM.war){const gm=reg(new THREE.MeshStandardMaterial({color:0xd8a840,metalness:.85,roughness:.35}));for(const [st,s] of KD.hallStatues){const ch=makeChar(KHUM.war,6,()=>gm);kPose(ch,KHUM.war,'idle');ch.obj.position.y=1.5;ch.obj.rotation.y=Math.PI+s*.2;st.add(ch.obj);attachTo(ch,/Head$/,nemes(),[0,.08,0])}}}catch(e){console.warn(e)}return _bn.apply(this,arguments)}}
{const _u=update;let tk=0;update=function(dt){_u(dt);if(!TOMB.built)return;const ex=TOMB.exit;if(ex){ex[2].material.opacity=.7+Math.sin(now*2)*.2;if(inKT(P.x,P.z)&&Math.hypot(P.x-ex[0],P.z-ex[1])<2.2&&!tpBusy&&!dead){teleportTo('mezarout')}}
  tk-=dt;if(tk>0)return;tk=.3;if(TOMB.chest&&!TOMB.opened&&inKT(P.x,P.z)&&Math.hypot(P.x-TOMB.chest[0],P.z-TOMB.chest[1])<3.2){if((P.mats.mezar_anahtari||0)>0){P.mats.mezar_anahtari--;TOMB.opened=true;spawnDrop({kind:'mat',id:'chest_hazine',q:1},TOMB.chest[0],TOMB.chest[1]+2);banner('Firavun Hazinesi açıldı!');sfx.lvl&&sfx.lvl()}else if(throttle('tkey',4))log('Bu sandık için Mezar Anahtarı gerekiyor.','#ff9a70')}}}
window.__tomb=()=>({rooms:TOMB.rooms.length,mobs:TOMB.mobs.filter(e=>!e.dead).length,links:TOMB.links.size});window.__tombIn=()=>{P.lvl=Math.max(P.lvl,25);enterTomb()};
window.__kt=(lx,lz)=>{P.x=KT.x+(lx||0);P.z=KT.z+(lz||0);P.y=gY(P.x,P.z);return 'ok'};
