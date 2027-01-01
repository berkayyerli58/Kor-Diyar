// Kül Geçidi • oda kadrosu tek yetki kaynağıdır. Rütbe kimliklerini değiştirme.
const kdLs={on:'',want:'',no:0,down:0,seen:0,haber:0,root:null,flags:[]};
const kdLsKart=document.createElement('section');
kdLsKart.id='kd-gecit';kdLsKart.hidden=true;$('#hud').append(kdLsKart);
const kdLsYet=(G,r,i)=>r===0||r===2&&G.b.sub?.[i]!==0;
const kdLsBut=(a,t)=>'<button class="mb sm" data-ls="'+a+'">'+t+'</button>';
function kdLsHaber(q){if(q&&started&&q.t!==kdLs.haber){kdLs.haber=q.t;banner(q.body)}}
function kdLsMetin(G,r,w){
 const n=w.limit+'v'+w.limit;
 if(!w.acik)return w.gelen?esc(w.rakip)+' savaş ilan ediyor · '+n+(kdLsYet(G,r,1)?'<div>'+kdLsBut('evet','Kabul et')+kdLsBut('hayir','Reddet')+'</div>':''):'Yanıt bekleniyor · '+esc(w.rakip)+' · '+n;
 const ilk=w.taraf==='A',say=(ilk?w.a:w.b).length;
 let h='<b>'+esc(G.ad)+' – '+esc(w.rakip)+'</b><br>'+w.taraf+' bölgesi · '+say+'/'+w.limit+' kişi';
 if(w.gelmedi&&kdLsYet(G,r,2))h+='<p>'+esc(w.rakip)+' sahada yok. Savaşı hükmen bitirebilirsin.</p>'+kdLsBut('savBit','Savaşı bitir');
 if(!kdLs.on)h+=say<w.limit?'<div>'+kdLsBut('savGir','Savaş başladı · Şimdi katıl')+'</div>':' · Kadro dolu';
 return h
}
function kdLsMenu(G,r){
 const w=kdLonDurum.sav;
 let h='<h4>Kül Geçidi</h4><p>İlk 100 puan kazanır. Rakibi her yenmen 1 puan getirir. İki takım da gelince 5 saniyelik geri sayım başlar.</p>';
 if(w)h+=kdLsMetin(G,r,w);
 else if(kdLsYet(G,r,0))h+='<label>Her loncadan en fazla 1–25 kişi · Deneme için 1 seç</label><div class="kd-lon-satir"><input id="lsAd" maxlength="18" placeholder="Rakip lonca adı"><input id="lsN" aria-label="Takım kapasitesi" type="number" min="1" max="25" value="1" style="max-width:60px">'+kdLsBut('sav','Savaş ilan et')+'</div>';
 else h+='<p>Onaylanan savaşlara görevler bölümünden katılabilirsin.</p>';
 if(!r)h+='<h4>Subay yetkileri</h4>'+['Savaş ilan et','Daveti kabul et veya reddet','Rakip gelmezse hükmen bitir'].map((t,i)=>'<label style="display:block"><input type="checkbox" data-subay '+(kdLsYet(G,2,i)?'checked':'')+'> '+t+'</label>').join('')+kdLsBut('savYet','Yetkileri kaydet');
 return h
}
document.addEventListener('click',e=>{
 const el=e.target.closest?.('[data-ls]');if(!el||!started)return;
 const a=el.dataset.ls,w=kdLonDurum.sav;
 if(a==='savYet')return kdLonYolla({a,v:[...$('#sysBd').querySelectorAll('[data-subay]')].map(q=>+q.checked)});
 if(a==='sav'){
  const v=$('#lsAd').value.trim(),n=Number($('#lsN').value);
  if(!v||!Number.isInteger(n)||n<1||n>25)return log('Lonca adı ve 1–25 arası kişi sayısı gir.','#ffba79');
  return kdLonYolla({a,v,n})
 }
 if(!w||el.closest('#kd-gecit')&&kdLsKart.dataset.key!==w.key)return;
 const key=w.key;
 if(a==='savGir'){
  if(dead||DGS.on||kuOn||znHere()||kdDuel.id||!kdNet.live||!kdRoomId||!kdInField())return log('Savaş için canlı odada normal haritaya dön.','#ffba79');
  kdLs.want=key;kdLs.until=kdMs()+9500
 }
 if(a==='evet'||a==='hayir')kdLonYolla({a:'savY',v:+(a==='evet'),key});
 else if(a==='savBit'||a==='savGir'||a==='savCik')kdLonYolla({a,key})
});
function kdLsHtml(el,h){el.hidden=!h;if(el.dataset.last!==h){el.dataset.last=h;el.innerHTML=h}}
function kdLsSync(){
 const G=kdLonG(),w=G&&kdLonDurum.sav,r=kdLonRut();
 kdLs.seen=kdMs();
 if(kdLs.on&&(!w?.katildi||w.key!==kdLs.on))kdLsDon();
 if(!kdLs.on&&w?.katildi&&kdLs.want===w.key&&kdLs.until>kdMs()&&!dead&&!DGS.on&&!kuOn&&!kdDuel.id)kdLsGir(w);
 const kart=w&&(w.acik?(!kdLs.on||w.gelmedi&&kdLsYet(G,r,2)):w.gelen&&kdLsYet(G,r,1));
 kdLsKart.dataset.key=w?.key||'';
 kdLsHtml(kdLsKart,kart?'<strong>Lonca Savaşı · Kül Geçidi</strong>'+kdLsMetin(G,r,w):'');
 document.body.classList.toggle('ls-gorev',!!kart||!!kdLs.on);
 if(!kdLs.on){kdLsHtml(kdLonSerit,'');return}
 const arma=(t,amb)=>{const k=t+':'+amb;if(kdLs[t]?.k!==k)kdLs[t]={k,h:kdArma(amb,26)};return kdLs[t].h};
 const sat=(t,ad,amb,p,n)=>'<div>'+arma(t,amb)+'<b>'+t+'</b>'+esc(ad)+'<small>'+n+'/'+w.limit+'</small><strong>'+p+'</strong></div>';
 const s=sat(w.taraf,G.ad,G.b.amb,w.benim,(w.taraf==='A'?w.a:w.b).length),d=sat(w.taraf==='A'?'B':'A',w.rakip,w.amb,w.onun,(w.taraf==='B'?w.a:w.b).length);
 const mesaj=kdLs.down?'Üssüne dönüyorsun':!w.a.length||!w.b.length?'Rakip bekleniyor · '+Math.ceil(w.bosMs/1000)+' sn':w.bekle>0?'Başlangıç · '+Math.ceil(w.bekle/1000):kdLsAlan()+' · Hedef 100';
 kdLsHtml(kdLonSerit,(w.taraf==='A'?s+d:d+s)+'<footer>'+mesaj+kdLsBut('savCik','Ayrıl')+'</footer>')
}
function kdLsRakip(id){
 const w=kdLonDurum.sav;
 if(!kdLs.on||kdLs.down||w?.key!==kdLs.on||w.bekle!==0)return false;
 return w.taraf==='A'?w.a.includes(kdRoomId)&&w.b.includes(id):w.b.includes(kdRoomId)&&w.a.includes(id)
}
function kdLsOlum(id){
 if(kdLs.down)return;
 kdLs.down=kdMs()+3000;kdHold=3;protT=6;clearMoveState();dash=null;setTarget(null);
 kdLonYolla({a:'dus',key:kdLs.on,to:id,no:++kdLs.no});banner('Yenildin · Üssüne dönüyorsun')
}
{const o=kdPublicFrame;kdPublicFrame=function(){const f=o();if(kdLs.on&&f.pose){f.pose.ins=kdLs.on;if(kdLs.down){f.pose.dead=true;f.pose.hp=0}}return f}}
const kdLsPaket=new Set(['f','e','ph','pr','po','ps']);
{const o=kdNet.send;kdNet.send=function(to,m,fast){if(kdLs.on&&kdLsPaket.has(m?.t)){m.ls=kdLs.on;if(kdLs.down&&m.t==='f')m.d=1}return o.call(kdNet,to,m,fast)}}
for(const k of kdLsPaket){
 const o=kdNet.on[k];if(!o)continue;
 kdNet.on[k]=(m,p)=>{if((m.ls||'')!==kdLs.on||kdLs.on&&k==='po')return;o(m,p)}
}
{const o=kdGoPeer;kdGoPeer=function(id){if(kdLs.on||kdPeerSpot(id)?.z< -1600)return log('Savaş alanına görev kartından katıl.');return o(id)}}

// Aynı geçitte iki ayrı savaş birbiriyle etkileşemez.
const LS_Z=-1800;
const kdLsEn=z=>22+5*Math.cos(.14*z)+1.6*Math.cos(.31*z);
const kdLsY=(x,z)=>5+.18*Math.sin(x*.31)*Math.sin(z*.18)+.1*Math.cos(.38*z)+Math.max(0,Math.abs(z)-27)*.09+Math.max(0,Math.abs(x)-kdLsEn(z)+2)**1.28*.33;
const kdLsTas=[[-11,-9],[11,9],[-13,16],[13,-16]];
const kdLsYol=(x,z)=>Math.abs(z)<49&&Math.abs(x)<kdLsEn(z)&&kdLsTas.every(([a,b])=>Math.hypot(x-a,z-b)>2.6);
const kdLsAlan=()=>P.z-LS_Z>30?'A · Kızıl Burç':P.z-LS_Z< -30?'B · Ayaz Burcu':'Orta Meydan';
const kdLsYer=(taraf,i)=>{const d=taraf==='A'?1:-1;return [d*([0,-1,1,-2,2][i%5])*3,LS_Z+d*(44-2.7*Math.floor(i/5)),d>0?Math.PI:0]};
{const r=navRegion,h=H,w=walkable,s=inSafe,n=zoneName;
 navRegion=function(x,z){return z< -1600?kdLs.on&&Math.abs(z-LS_Z)<57&&Math.abs(x)<38?'gecit':'':r(x,z)};
 H=function(x,z){return z< -1600?kdLsY(x,z-LS_Z):h(x,z)};
 walkable=function(x,z){return z< -1600?!!kdLs.on&&kdLsYol(x,z-LS_Z):w(x,z)};
 inSafe=function(){return kdLs.on?false:s()};
 zoneName=function(){return kdLs.on?kdLsAlan():n.apply(this,arguments)}
}
function kdLsKonum(x,z,f){
 clearMoveState();setTarget(null);dash=null;NPC_OPEN=null;closeAll();navReset();
 P.x=lastPX=x;P.z=lastPZ=z;P.y=gY(x,z);face=me.obj.rotation.y=f;yaw=f-Math.PI;
 me.obj.position.set(x,P.y,z);kuYoldas();SAFEP.ok=false;cambT=0;camPT=null;protT=3;
 for(const id of [...kdPvp.ent.keys()])kdPvpBirak(id);
 for(const m of [kdPvp.once,kdPvp.ilk,kdPvp.gelen,kdPvp.vur])m.clear()
}
function kdLsGir(w){
 if(!kdLs.root)kdLsKur();
 if(skBase.on)skLeave();if(ayBase.on)ayLeave();
 kdLs.base={pos:[P.x,P.z,face],bg:scene.background,env:scene.environmentIntensity,fog:scene.fog.clone(),hp:P.hp,mp:P.mp};
 kdLs.on=w.key;kdLs.want='';kdLs.root.visible=true;scene.background=new THREE.Color(0x494653);
 kdLsKonum(...kdLsYer(w.taraf,w.sira));banner('Kül Geçidi · '+kdLsAlan())
}
function kdLsDon(){
 const b=kdLs.base;if(!kdLs.on)return;
 kdLs.on=kdLs.want='';kdLs.down=kdHold=0;kdLs.root.visible=false;
 scene.background=b.bg;scene.environmentIntensity=b.env;scene.fog.color.copy(b.fog.color);scene.fog.density=b.fog.density;
 P.hp=Math.min(S.hp,b.hp);P.mp=Math.min(S.mp,b.mp);kdLsKonum(...b.pos);
 kdLsHtml(kdLonSerit,'');kdLsHtml(kdLsKart,'');document.body.classList.remove('ls-gorev')
}
{const b=backToSelect;backToSelect=function(){kdLsDon();kdLsHtml(kdLsKart,'');document.body.classList.remove('ls-gorev');return b.apply(this,arguments)}}
{const o=update;update=function(dt){
 o(dt);if(!kdLs.on)return;
 const w=kdLonDurum.sav,t=kdMs();
 if(!kdNet.live||t-kdLs.seen>12000||w?.key!==kdLs.on||Math.abs(P.z-LS_Z)>57){kdLsDon();return}
 if(kdLs.down&&t>=kdLs.down){
  kdLs.down=kdHold=0;P.hp=S.hp;P.mp=S.mp;kdLsKonum(...kdLsYer(w.taraf,w.sira))
 }
 scene.fog.color.setHex(0x595864);scene.fog.density=.015;scene.environmentIntensity=.36;
 for(const g of kdLs.flags){
  const a=g.attributes.position;
  for(let i=0;i<a.count;i++)a.setZ(i,.18*Math.sin(a.getX(i)*3+now*3+a.getY(i))*(.5-a.getY(i)));
  a.needsUpdate=true
 }
}}
{const o=drawMini;drawMini=function(){
 if(!kdLs.on)return o();
 const c=mm,w=kdLonDurum.sav;c.clearRect(0,0,180,180);c.save();c.translate(90,90);
 c.beginPath();c.arc(0,0,90,0,7);c.clip();c.fillStyle='#191619';c.fillRect(-90,-90,180,180);
 c.beginPath();for(const d of [1,-1])for(let z=-49;z<=49;z++)c.lineTo(d*kdLsEn(z)*1.58,d*z*1.58);
 c.closePath();c.fillStyle='#59483b';c.fill();c.strokeStyle='#af9565';c.stroke();
 c.textAlign='center';c.font='bold 13px sans-serif';c.fillStyle='#ffa376';c.fillText('A',0,80);c.fillStyle='#98d7ff';c.fillText('B',0,-72);
 function nokta(x,z,r,k){c.fillStyle=k;c.beginPath();c.arc(x*1.58,z*1.58,r,0,7);c.fill()}
 for(const [x,z] of kdLsTas)nokta(x,z,4,'#261f20');
 for(const [id,f] of kdFast)if(f.last&&!f.hide&&(w.a.includes(id)||w.b.includes(id)))nokta(f.last.x,f.last.z-LS_Z,2.5,w.a.includes(id)?'#ff7542':'#5cbfff');
 nokta(P.x,P.z-LS_Z,3.5,'#fffab7');c.restore()
}}

// Geometri yalnızca ilk girişte kurulur. Tekrarlanan fotogrametri parçaları ortak çizilir.
function kdLsKur(){
 const root=new THREE.Group();root.name='Kül Geçidi';root.position.z=LS_Z;
 const geo=new THREE.PlaneGeometry(88,128,110,160);geo.rotateX(-Math.PI/2);
 const p=geo.attributes.position,uv=geo.attributes.uv,c=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),y=kdLsY(x,z),yol=Math.exp(-Math.pow((x-3*Math.sin(z*.2))/6,2));
  p.setY(i,y);uv.setXY(i,x/5,z/5);
  const v=(.42+.29*yol+.09*Math.sin(x*.61+z*.26)*Math.cos(z*.53))*Math.min(1,Math.max(.3,(kdLsEn(z)+3-Math.abs(x))*.16));
  c.push(v*.86,v*.81,v*.8)
 }
 geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));geo.computeVertexNormals();
 const yer=new THREE.Mesh(geo,pbr('rocky_trail_02',1,{mat:{vertexColors:true}}));yer.receiveShadow=true;root.add(yer);
 const kor=canvasT(96,128,x=>{
  const g=x.createRadialGradient(48,64,1,48,64,48);
  for(const [a,b] of [[0,'#fffddb'],[.14,'#ffad38'],[.37,'#fa510687'],[1,'#b1310100']])g.addColorStop(a,b);
  x.fillStyle=g;x.fillRect(0,0,96,128)
 });
 const ates=new THREE.SpriteMaterial({map:kor,depthWrite:false,transparent:true,blending:THREE.AdditiveBlending});
 for(const d of [-1,1])for(const s of [-1,1]){
  const x=9*s,z=d*35;
  const fl=new THREE.Sprite(ates);fl.scale.set(1.9,3.4,1);fl.position.set(x,kdLsY(x,z)+.96,z);root.add(fl);
  const g=new THREE.PlaneGeometry(3,7,12,14),a=g.attributes.position;
  for(let i=0;i<a.count;i++){
   const u=a.getX(i),v=a.getY(i)-3.5;
   a.setY(i,v+Math.pow(-v/7,5)*(.75*Math.abs(u)+.34*Math.sin(19*u)))
  }
  kdLs.flags.push(g);
  const flag=new THREE.Mesh(g,new THREE.MeshStandardMaterial({side:THREE.DoubleSide,color:d>0?0xa42b1a:0x24517d,roughness:.92}));
  flag.position.set(s*10,14,d*47);flag.rotation.y=d<0?Math.PI:0;root.add(flag)
 }
 kdLs.root=root;scene.add(root);kdLsRuins(root).catch(e=>console.warn('Kül Geçidi',e))
}
async function kdLsRuins(root){
 const pieces=new Map();
 function koy(model,x,z,width,height,depth,angle=0,base=0){
  if(!model)return;
  const ob=model.clone(true);ob.updateMatrixWorld(true);
  const b=new THREE.Box3().setFromObject(ob),v=b.getSize(new THREE.Vector3()),m=b.getCenter(new THREE.Vector3());
  if(b.isEmpty()||Math.min(v.x,v.y,v.z)<.0001)return;
  const mt=new THREE.Matrix4().makeRotationY(angle).scale(new THREE.Vector3(width/v.x,height/v.y,depth/v.z));
  mt.setPosition(x,kdLsY(x,z)+base,z).multiply(new THREE.Matrix4().makeTranslation(-m.x,-b.min.y,-m.z));
  ob.traverse(o=>{
   if(!o.isMesh)return;
   const k=o.geometry.uuid+':'+(o.material.uuid||o.id);
   if(!pieces.has(k))pieces.set(k,{o,ms:[]});
   pieces.get(k).ms.push(mt.clone().multiply(o.matrixWorld))
  })
 }
 function ciz(){
  for(const {o,ms} of pieces.values()){
   const inst=new THREE.InstancedMesh(o.geometry,o.material,ms.length);
   ms.forEach((m,i)=>inst.setMatrixAt(i,m));inst.receiveShadow=true;inst.castShadow=ms.length<=8;
   root.add(inst)
  }
  pieces.clear()
 }
 await Promise.all(['modular_fort_01','namaqualand_cliff_01','boulder_01','dead_tree_trunk','stone_fire_pit'].map(async(id,i)=>{
  const g=(await loadModel(id+'_lod1')).scene;
  for(const d of [-1,1]){
   if(i===0){
    const n=s=>g.getObjectByName('modular_fort_01_'+s);
    koy(n('wall_thin_gate_01'),0,51*d,14,12,4,d>0?0:Math.PI,-.6);
    for(const s of [-1,1]){
     koy(n('tower_round'),s*10,52*d,10,17,10,0,-1);
     koy(n('wall_thick_straight_01'),s*21,d*52,15,10,5,0,-2)
    }
   }
   if(i===1)for(let j=-6;j<=6;j++){
    const z=j*10;
    koy(g,d*(kdLsEn(z)+7),z,13,17+6*Math.cos(j*3.6),18,d*1.57+.23*Math.sin(j),-6);
    koy(g,d*(35+5*Math.cos(j)),z,21,25+12*Math.sin(j*4.8),24,-d*.93,-4)
   }
   if(i===2){
    for(const [x,z] of kdLsTas)if(Math.sign(x)===d)koy(g,x,z,5,3.7,4.6,d*.68,-.5);
    for(let j=-11;j<=11;j++){const z=j*4.4;koy(g,d*(kdLsEn(z)+2),z,4.6,3+Math.cos(j),6,j*.56,-1.3)}
   }
   if(i===3)for(const z of [-33,-14,1,25,37])koy(g,d*(kdLsEn(z)-.1),d*z,4,7+Math.cos(z)*2,4,z,-.85);
   if(i===4)for(const x of [-9,9])koy(g,x,35*d,1.6,.65,1.6)
  }
  ciz()
 }))
}
