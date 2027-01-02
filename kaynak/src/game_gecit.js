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
 if(kdLs.test){if(a==='don')kdLsDon();return}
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
 if(kdLs.test)return;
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
 kdNet.on[k]=(m,p)=>{if(k==='f'&&kdLs.test&&m.ls===kdLs.on&&p.id===kdLs.test.host)kdLs.test.at=kdMs();
 if((m.ls||'')!==kdLs.on||kdLs.on&&k==='po')return;o(m,p);if(k==='f'&&kdFast.has(m.r))kdFast.get(m.r).testKey=m.ls}
}
{const o=kdGoPeer;kdGoPeer=function(id){if(kdLs.on||kdPeerSpot(id)?.z< -1600)return log('Savaş alanına görev kartından katıl.');return o(id)}}

// Aynı geçitte iki ayrı savaş birbiriyle etkileşemez.
// Dönel simetri: iki takım da önce dış sırta yönelir, sonra meydana kıvrılır.
const LS_Z=-1800;
const kdLsHat=[[-18,41],[-31,39],[-41,34],[-45,29],[-44,22],[-39,19],[-33,20],[-28,20],[-24,16],[-25,11],[-21,6],[-13,4],[-5,1]];
const kdLsKis=t=>Math.min(1,Math.max(0,t));
function kdLsIz(x,z){
 const d=z<0?-1:1;x*=d;z*=d;
 let r=1e6;
 for(let i=1;i<kdLsHat.length;i++){
  const a=kdLsHat[i-1],b=kdLsHat[i],u=b[0]-a[0],v=b[1]-a[1],dx=x-a[0],dz=z-a[1];
  const f=kdLsKis((dx*u+dz*v)/(u*u+v*v));r=Math.min(r,(dx-f*u)**2+(dz-f*v)**2)
 }
 return Math.sqrt(r)
}
function kdLsKenar(x,z){
 const d=z<0?-1:1;
 const merkez=16.7-Math.hypot(x*.94,z)+.56*Math.cos(.55*x)*Math.cos(.45*z);
 const us=13.1-Math.hypot(x*d+18,(z*d-41)*1.1);
 return Math.max(merkez,us,3.15+.55*Math.cos(z*.7)-kdLsIz(x,z))
}
const kdLsOcak=Array.from({length:6},(_,i)=>{const a=(i+.5)*Math.PI/3;return [5.35*Math.cos(a),5.35*Math.sin(a)]});
// Kapı koordinatları: u içeri, v kapının sağına doğru. Açıklık iki yönde aynı.
function kdLsKapi(x,z,d){
 const u=(x*d+15)*.9701425-(z*d-4.5)*.2425356,v=Math.abs((x*d+15)*.2425356+(z*d-4.5)*.9701425);
 return Math.abs(u)<.62&&v>3.12&&v<7.6||Math.abs(u-2.7)<1.66&&Math.abs(v-6)<1.66
}
function kdLsYol(x,z){
 const a=Math.abs(x+(z<0?-18:18)),b=Math.abs(z);
 if(a>7.8&&a<10.2&&Math.abs(b-45)<1.18)return false;
 if(a<14&&b>49-(Math.max(0,a-6)*.43))return false;
 if(Math.abs(x)>50||kdLsKenar(x,z)<=0||kdLsKapi(x,z,1)||kdLsKapi(x,z,-1))return false;
 return Math.abs(x)>7||Math.abs(z)>7||kdLsOcak.every(([a,b])=>(x-a)**2+(z-b)**2>.96)
}
const kdLsZirve=[[-19,61,21,43,.2],[-34,50,13,39,1.3],[-51,43,12,30,.9],[1,44,10,34,.4],[3,36,10,28,-.5],[12,27,9,21,.5],[28,8,9,20,.9],[32,36,16,32,.1]];
function kdLsY(x,z){
 const k=kdLsKenar(x,z),t=kdLsKis((Math.abs(z)+.48*Math.abs(x)-16)/25);
 const h=12+11*t*t*(3-2*t)+(.12*Math.cos(.38*z)*Math.cos(.41*x)+.08*Math.sin(.83*x)*Math.sin(.62*z))*kdLsKis((x*x+z*z-36)/20);
 const u=kdLsKis((-k-1.2)/5),kayalik=Math.sin(x*1.4+z*.47)+Math.sin(z*1.1-x*.64)+.4*Math.cos(x*3.1);
 const y=h+u*(kayalik-2)-u*u*(h+3);
 if(k> -1.2)return y;
 // Kayalıkların eteği suya genişleyerek iner. Yürünebilir alan değişmez.
 let etek=-6;
 for(const [a,b,w,v] of kdLsZirve){
  const r=Math.sqrt(Math.min((x-a)**2+(z-b)**2,(x+a)**2+(z+b)**2));
  etek=Math.max(etek,(1-r/(w*.91))*v*.8+kayalik*1.3-2)
 }
 return Math.max(y,etek)
}
const kdLsAlan=()=>Math.hypot(Math.abs(P.x)-18,Math.abs(P.z-LS_Z)-41)<14?P.z>LS_Z?'A · Kızıl Burç':'B · Ayaz Burcu':Math.hypot(P.x,P.z-LS_Z)<18?'Orta Meydan':'Uçurum Sırtı';
const kdLsYer=(taraf,i)=>{const d=taraf==='A'?1:-1;return [d*(-18+([0,-1,1,-2,2][i%5])*2.65),LS_Z+d*(46-2.5*Math.floor(i/5)),d>0?Math.PI+1.28:1.28]};
{const r=navRegion,h=H,w=walkable,s=inSafe,n=zoneName;
 navRegion=function(x,z){return z< -1600?kdLs.on&&Math.abs(z-LS_Z)<57&&Math.abs(x)<52?'gecit':'':r(x,z)};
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
 kdLs.on=w.key;kdLs.want='';kdLs.root.visible=true;kdLsIsik(true);
 kdLsKonum(...(w.testPos||kdLsYer(w.taraf,w.sira)));banner('Kül Geçidi · '+kdLsAlan())
}
function kdLsDon(){
 const b=kdLs.base;if(!kdLs.on)return;
 kdLs.test=null;kdLs.on=kdLs.want='';kdLs.down=kdHold=0;kdLs.root.visible=false;
 kdLsIsik(false);scene.background=b.bg;scene.environmentIntensity=b.env;scene.fog.color.copy(b.fog.color);scene.fog.density=b.fog.density;
 P.hp=Math.min(S.hp,b.hp);P.mp=Math.min(S.mp,b.mp);kdLsKonum(...b.pos);
 kdLsHtml(kdLonSerit,'');kdLsHtml(kdLsKart,'');document.body.classList.remove('ls-gorev')
}
{const b=backToSelect;backToSelect=function(){kdLsDon();kdLsHtml(kdLsKart,'');document.body.classList.remove('ls-gorev');return b.apply(this,arguments)}}
{const o=update;update=function(dt){
 o(dt);if(!kdLs.on)return;
 const w=kdLonDurum.sav,t=kdMs();
 if(kdLs.test){
  if(kdLs.test.host&&(!kdNet.live||t-kdLs.test.at>12000)){kdLsDon();banner('Harita kontrolü sona erdi.');return}
  kdLsTestHud()
 }
 if((!kdLs.test&&(!kdNet.live||t-kdLs.seen>12000||w?.key!==kdLs.on))||Math.abs(P.z-LS_Z)>57){kdLsDon();return}
 if(kdLs.down&&t>=kdLs.down){
  kdLs.down=kdHold=0;P.hp=S.hp;P.mp=S.mp;kdLsKonum(...kdLsYer(w.taraf,w.sira))
 }
 scene.fog.color.setHex(0xb4655b);scene.fog.density=.009;scene.environmentIntensity=.48;kdLs.saat.value=now;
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
 if(!kdLs.harita)kdLs.harita=canvasT(180,180,b=>{
  for(let j=0;j<180;j++)for(let i=0;i<180;i++){
   const x=(i-90)/1.46,z=(j-90)/1.46,k=kdLsKenar(x,z);
   b.fillStyle=kdLsYol(x,z)?Math.abs(z)>31?'#a58057':kdLsIz(x,z)<1.35?'#b79268':'#806044':k>-.95?'#e0bc82':k> -4?'#493434':'#213b45';
   b.fillRect(i,j,1,1)
  }
 }).image;
 c.drawImage(kdLs.harita,-90,-90);
 c.textAlign='center';c.font='bold 14px sans-serif';c.fillStyle='#ffc095';c.fillText('A',-26,65);c.fillStyle='#b0e5ff';c.fillText('B',26,-55);
 function nokta(x,z,r,k){c.fillStyle=k;c.beginPath();c.arc(x*1.46,z*1.46,r,0,7);c.fill()}
 for(const [id,f] of kdFast)if(f.last&&!f.hide&&(kdLs.test?f.testKey===kdLs.on&&kdMs()-f.at<3000:w.a.includes(id)||w.b.includes(id)))nokta(f.last.x,f.last.z-LS_Z,2.5,!kdLs.test&&w.a.includes(id)?'#ff7542':'#5cbfff');
 nokta(P.x,P.z-LS_Z,3.5,'#fffab7');c.restore()
}}

// Harita denetimi. Savaş anahtarları altı hex karakterdir, gm önekiyle kesişmez.
const kdLsNokta=[
 ['A · Kızıl Burç',-18,41,4.5],['A · Patika',-44,23,2.1],['A · Kapı',-21,6,1.8],
 ['Orta Meydan',0,0,1.8],['B · Kapı',21,-6,4.94],['B · Patika',44,-23,5.24],['B · Ayaz Burcu',18,-41,1.36]
];
function kdLsTestHud(){
 document.body.classList.add('ls-gorev');
 kdLsHtml(kdLsKart,'');
 kdLsHtml(kdLonSerit,'<footer>Kontrol · '+kdLsAlan()+kdLsBut('don','Geri dön')+'</footer>')
}
function kdLsTestGir(key,host,pos){
 if(!started||!me||dead||DGS.on||kuOn||znHere()||kdDuel.id||!kdInField()||kdLonDurum.sav?.katildi||
    (kdLs.want&&kdLs.until>kdMs())||(kdLs.on&&(!kdLs.test||kdLs.on!==key||kdLs.test.host!==host)))return 'Geçiş yapılamadı. Önce normal haritaya dön.';
 if(!kdLs.on)kdLsGir({key,testPos:pos});
 else kdLsKonum(...pos);
 kdLs.test={host,at:kdMs()};kdLsTestHud();banner('Kül Geçidi · Harita kontrolü');
 return 'Kül Geçidi’ne ışınlandı.'
}
function kdLsCek(o,p){
 const {key,x,z,host}=o.v||{};
 if(!kdNet.live||!kdRoomId||!host||host!==p.id||!/^gm[0-9a-f]{4}$/.test(key)||!Number.isFinite(o.ts)||Math.abs(Date.now()-o.ts)>15000||
    !Number.isFinite(x)||!Number.isFinite(z)||Math.abs(z)>56||!kdLsYol(x,z))return 'Çağrı geçersiz veya süresi doldu.';
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8,u=x+1.8*Math.cos(a),v=z+1.8*Math.sin(a);
  if(kdLsYol(u,v)&&Math.abs(kdLsY(u,v)-kdLsY(x,z))<1.4)return kdLsTestGir(key,host,[u,LS_Z+v,-Math.PI/2-a])
 }
 return 'Yakında uygun zemin yok.'
}
TABPERM.gecit='players';TABS.unshift(['gecit','Kül Geçidi']);kdAdmTabs.push('gecit');
{const old=admExtra;admExtra=function(t){
 if(t!=='gecit')return old(t);
 const own=kdLs.test&&!kdLs.test.host;
 const rows=kdOnline().slice(1).map(([id,n])=>'<p>'+esc(n)+' <button class="mb sm" data-cek="'+esc(id)+'">Yanıma çek</button></p>').join('');
 return '<h4>Kül Geçidi · Harita kontrolü</h4><p class="note">Lonca gerekmez. Savaş ve puanlama kapalıdır. Işınlanmak için bir bölge seç.</p>'+
 kdLsNokta.map(([n],i)=>'<button class="mb" data-gecit="'+i+'">'+n+'</button>').join(' ')+
 (kdLs.test?' <button class="mb" data-ls="don">Geri dön</button>':'')+
 '<h4>Oyuncular</h4><button class="mb sm" data-gecit="yenile">Listeyi yenile</button>'+
 (!own?'<p>Önce bir bölgeye ışınlan.</p>':!kdAuth.key||!kdNet.live||!kdRoomId?'<p>Oyuncu çekmek için yönetici başlatıcısıyla canlı odaya bağlan.</p>':rows||'<p>Odada başka oyuncu yok.</p>')
}}
document.addEventListener('click',e=>{
 const b=e.target.closest?.('#admBd [data-gecit],#admBd [data-cek]');
 if(!b||!started||!staffCan('players'))return;
 const {gecit,cek}=b.dataset;
 if(gecit==='yenile')return renderAdm();
 if(cek){
  if(!kdLs.test||kdLs.test.host||!kdAuth.key||!kdNet.live||!kdRoomId)return log('Önce harita kontrolüne gir.');
  const f=kdFast.get(cek);if(!f?.look?.pid)return renderAdm();
  kdAdminDo(cek,'gecit',{key:kdLs.on,host:kdNet.id,x:P.x,z:P.z-LS_Z},f.look.name);return
 }
 const point=kdLsNokta[Number(gecit)];if(!point)return;
 const [name,x,z,face]=point;
 const msg=kdLsTestGir(kdLs.on||'gm'+crypto.randomUUID().slice(0,4),'',[x,LS_Z+z,face]);
 log(msg);admLog(name+' · '+msg)
});

// Geometri yalnızca ilk girişte kurulur. Tekrarlanan fotogrametri parçaları ortak çizilir.
function kdLsIsik(ac){
 kdGecitAcik=ac;
 const b=kdLs.base;
 if(ac){
  b.gunes=sunOff.clone();b.lamba=[];
  scene.traverse(o=>{
   if(!o.isHemisphereLight&&!o.isDirectionalLight)return;
   b.lamba.push([o,o.color.clone(),o.intensity]);
   o.color.setHex(o.isHemisphereLight?0xfbd8d2:0xff9857);
   o.intensity=o.isHemisphereLight?1.14:2.65
  });
  sunOff.set(-.53,.27,-.83).normalize().multiplyScalar(200);
  scene.background=new THREE.Color(0xbd4934)
 }else{
  sunOff.copy(b.gunes);for(const [o,c,i] of b.lamba){o.color.copy(c);o.intensity=i}
 }
 if(csm)csm.lightDirection.copy(sunOff).normalize().negate();
 else if(sun)sun.position.copy(sun.target.position).add(sunOff)
}
// Gün batımı ve dalgalar aynı güneş yönünü kullanır. Yansıma için ikinci kamera yok.
function kdLsUfuk(root){
 const uniforms={saat:kdLs.saat={value:0}};
 const ortak=`
 uniform float saat;
 varying vec3 konum;
 const vec3 batim=vec3(-.53,.157,-.833);
 float hash2(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
 }
 float dal(vec2 p){
  vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
  return mix(mix(hash2(a),hash2(a+vec2(1,0)),b.x),mix(hash2(a+vec2(0,1)),hash2(a+vec2(1)),b.x),b.y);
 }`;
 const son=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`;
 const gok=new THREE.Mesh(new THREE.SphereGeometry(1,32,18),new THREE.ShaderMaterial({
  uniforms,side:THREE.BackSide,depthWrite:false,
  vertexShader:`varying vec3 konum;void main(){
   konum=position;vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
   gl_Position=clip.xyww;
  }`,
  fragmentShader:ortak+`
  void main(){
   vec3 v=normalize(konum);float h=max(0.,v.y),r=length(v-normalize(batim));
   vec3 col=mix(vec3(2.1,.33,.062),vec3(.63,.045,.049),smoothstep(.02,.34,h));
   col=mix(col,vec3(.055,.026,.102),smoothstep(.22,.77,h));
   vec2 p=v.xz/(h+.115)*vec2(1.25,3.2)+vec2(saat*.009,0);
   float n=.55*dal(p)+.27*dal(p*2.2)+.13*dal(p*5.)+.05*dal(p*12.);
   float cloud=smoothstep(.44,.71,n)*smoothstep(0.,.14,h);
   col=mix(col,vec3(.17,.028,.056)+vec3(.92,.155,.032)*(1.-cloud),cloud);
   col+=vec3(2.8,1.07,.23)*exp(-r*6.)+vec3(7.,4.,1.4)*(1.-smoothstep(.034,.037,r));
   gl_FragColor=vec4(col,1.);
  `+son
 }));
 gok.frustumCulled=false;gok.renderOrder=900;root.add(gok);
 const su=new THREE.Mesh(new THREE.PlaneGeometry(390,390),new THREE.ShaderMaterial({
  uniforms,vertexShader:`varying vec3 konum;void main(){
   vec4 w=modelMatrix*vec4(position,1.);konum=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
  }`,fragmentShader:ortak+`
  void main(){
   vec3 v=normalize(cameraPosition-konum);
   vec2 p=konum.xz*.6;float t=saat*.24;
   float a=dal(p+vec2(t,.3*t))-.5,b=dal(p*vec2(1.7,5.)-t)-.5;
   vec3 n=normalize(vec3(.23*a+.11*b,1.,.17*b-.09*a));
   float f=pow(1.-max(0.,dot(n,v)),3.);
   vec3 col=mix(vec3(.018,.103,.137),vec3(.78,.235,.135),f);
   vec3 ref=reflect(-v,n);float s=max(dot(ref,normalize(batim)),0.);
   col+=vec3(1.,.45,.17)*(pow(s,32.)*.9+pow(s,260.)*3.5)+.039*(a+b);
   gl_FragColor=vec4(mix(col,vec3(.47,.115,.088),smoothstep(58.,166.,distance(cameraPosition,konum))),1.);
  `+son
 }));
 su.rotation.x=-Math.PI/2;root.add(su)
}
function kdLsDag(root){
 // Üç katmanlı sırtlar. Batıda alçalan bir vadi güneşin önünü açık bırakır.
 for(let j=0;j<3;j++){
  const vs=[],uv=[],ix=[],c=[],N=216;
  for(let i=0;i<=N;i++){
   const a=i*2*Math.PI/N,x=Math.cos(a),z=Math.sin(a),b=a+j*7.13;
   const gun=kdLsKis((-.53*x-.833*z-.82)*6.6);
   const h=(31+j*10+9*Math.cos(b*11)+7*Math.sin(17*b)+3*Math.sin(41*b))*(1-.8*gun);
   const r=1/Math.hypot(x/(70+j*26),z/(69+j*25))+4*Math.sin(b*9);
   for(let k=0;k<=9;k++){
    const f=k/9,y=-5+h*Math.sin(Math.PI*f),l=r+(f-.48)*26+2*Math.sin(39*b+k*.42);
    vs.push(l*x,y,l*z);uv.push(i/7,k*.65);const v=.19+.21*f+.08*Math.cos(b*29);
    c.push(v,v*.83,v*.78);
    if(i&&k){const q=i*10+k;ix.push(q-11,q-10,q,q-11,q,q-1)}
   }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(vs,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();
  root.add(new THREE.Mesh(g,pbr('cliff_side',1,{mat:{side:THREE.DoubleSide,vertexColors:true}})))
 }
}
// Bütün kazık ve kirişler tek yerel kalıptan çıkar. Malzeme başına tek çizim.
function kdLsHisar(root){
 const tomruk=[],demir=[],tahta=[],mesale=[],Y=new THREE.Vector3(0,1,0);
 function biriktir(a,g){a.push(g.index?g.toNonIndexed():g)}
 for(const d of [1,-1]){
  const nokta=(u,v)=>[d*(-15+(.9701425*u+.2425356*v)),d*(4.5-.2425356*u+.9701425*v)];
  const p=(u,v,h)=>{const [x,z]=nokta(u,v);return new THREE.Vector3(x,h,z)};
  function kiris(a,b,r,grup=tomruk,k=1){
   const dir=b.clone().sub(a),g=new THREE.CylinderGeometry(r*k,r,dir.length(),8);
   g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y,dir.normalize()));
   const mid=a.clone().lerp(b,.5);biriktir(grup,g.translate(mid.x,mid.y,mid.z))
  }
  function kazik(u,v,r,h){
   const [x,z]=nokta(u,v),y=kdLsY(x,z)-.52,b=p(u,v,y+h),tip=p(u-.13,v,y+h+3.3*r);
   kiris(p(u,v,y),b,r);kiris(b,tip,r,tahta,.012);
   for(const dy of [.25,h*.55])kiris(p(u,v,y+h-dy),p(u,v,y+h-dy+.13),r*1.075,demir)
  }
  for(const s of [-1,1]){
   kazik(0,3.55*s,.39,6.3);
   for(let j=0;j<10;j++)kazik(-.3*Math.sin(j*.38),s*(4.12+j*.35),.176,2.7+.34*Math.cos(j*2.5));
   for(const h of [12.7,13.75])kiris(p(-.47,3.75*s,h),p(-.47,7.45*s,h),.113);
   kiris(p(-.04,3.5*s,16.1),p(-.04,1.88*s,17.64),.17);
   for(let i=0;i<3;i++)kiris(p(-.13,3.6*s,15.2+i*.6),p(-1.03,4.26*s,15.94+i*.6),.16,tahta,.01);
   const q=p(-.65,s*3.54,15.12);kiris(q.clone().add(new THREE.Vector3(0,-1,0)),q,.13,demir);mesale.push(q);
   // Gözetleme kulesinin dört ayağı, çapraz payandaları, döşemesi ve açık korkulukları.
   const kule=(x,z,h)=>p(2.7+x,6*s+z,h);
   for(const a of [-1,1])for(const b of [-1,1]){
    const t=kule(a*1.12,b*1.12,21.25);
    kiris(kule(a*1.39,b*1.39,10.4),t,.21,tomruk,.74);
    for(const h of [12.8,15.6,18.4]){
     const u=kule(a*1.2,b*1.2,h),v=kule(-a*1.2,b*1.2,h),w=kule(a*1.2,-b*1.2,h);
     kiris(u,a===b?v:w,.148);
     if(h<18){kiris(u,kule(-a*1.2,b*1.2,h+2.8),.095);kiris(u,kule(a*1.2,-b*1.2,h+2.8),.095)}
    }
    for(const h of [19.05,19.62])kiris(kule(a*1.2,b*1.2,h),kule((a===b?-a:a)*1.2,(a===b?b:-b)*1.2,h),.084);
    kiris(t,kule(0,0,22.65),.135)
   }
   for(let i=-6;i<=6;i++)kiris(kule(-1.58,i*.24,18.57),kule(1.58,i*.24,18.57),.145,tahta);
   for(let j=0;j<4;j++){
    const w=1.92-j*.43,h=21.12+j*.37;
    const g=new THREE.CylinderGeometry(w-.54,w,.49,4,1,true);g.rotateY(Math.PI/4+.245);
    const m=kule(0,0,h);biriktir(demir,g.translate(m.x,m.y,m.z))
   }
   kiris(kule(0,0,22.24),kule(0,0,23.39),.155,demir,.018)
  }
  for(const y of [17.43,17.95])kiris(p(0,-4.65,y),p(0,4.65,y),.29);
  for(let j=-6;j<=6;j++)kiris(p(0,j*.48,18.11),p(-.21,j*.48,18.72+.52*Math.cos(j*.55)),.154,tahta,.01)
 }
 for(const [a,id,color] of [[tomruk,'bark_brown_02',0xa5826b],[tahta,'medieval_wood',0xf0c89a],[demir,'grey_roof_tiles',0x615659]]){
  const g=mergeGeometries(a),m=new THREE.Mesh(g,pbr(id,1,{size:1,mat:{color,side:THREE.DoubleSide}}));
  m.castShadow=m.receiveShadow=true;root.add(m);a.forEach(o=>o.dispose())
 }
 // Kırık taş halkalar, döşemeye gömülü kor damarları ve canlı ateş.
 const tas=[];
 for(let i=0;i<4;i++){
  const n=[1,16,26,36][i],r=[.02,1.85,3.66,4.87][i],R=[1.82,3.62,4.83,5.7][i];
  for(let j=0;j<n;j++){
   const g=new THREE.RingGeometry(r,R,Math.max(4,Math.ceil(60/n)),1,j*2*Math.PI/n+i*.43,2*Math.PI/n-.006);
   g.rotateX(-Math.PI/2);g.translate(0,12.04+.008*Math.sin(j*3),0);
   const a=g.attributes.position;for(let k=0;k<a.count;k++)g.attributes.uv.setXY(k,a.getX(k)/3,a.getZ(k)/3);
   tas.push(g)
  }
 }
 const zemin=new THREE.Mesh(mergeGeometries(tas),pbr('cobblestone_floor_08',1,{mat:{color:0xba9880}}));
 zemin.receiveShadow=true;root.add(zemin);tas.forEach(g=>g.dispose());
 const kor=new THREE.RingGeometry(1.81,4.86,80);kor.rotateX(-Math.PI/2);kor.translate(0,12.018,0);
 root.add(new THREE.Mesh(kor,new THREE.MeshBasicMaterial({color:0xff621e})));
 for(const [x,z] of kdLsOcak)mesale.push(new THREE.Vector3(x,12.67,z));
 const alev=new THREE.ShaderMaterial({uniforms:{saat:kdLs.saat},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
 vertexShader:`varying vec2 v;void main(){v=uv;vec4 q=modelViewMatrix[3];q.xy+=position.xy*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*q;}`,
 fragmentShader:`varying vec2 v;uniform float saat;
 void main(){
  float y=v.y,t=saat*5.+gl_FragCoord.x*.002;
  float x=v.x-.5+.075*y*sin(13.*y-t)+.038*sin(y*22.+t*1.3);
  float d=abs(x)*3.8+y+.09*sin(40.*x+7.*y-t)+.08*sin(75.*x-t*1.7);
  float k=(1.-smoothstep(.59,1.,d))*smoothstep(.0,.12,y);
  float glow=max(0.,1.-length((v-vec2(.5,.31))*vec2(2.,2.8)));
  gl_FragColor=vec4(vec3(2.,.28+.72*k*k,.035+.18*k*k),k+.26*glow*glow);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
 const g=new THREE.PlaneGeometry(2.9,2.35);g.translate(0,.99,0);
 mesale.forEach((v,i)=>{const m=new THREE.Mesh(g,alev);m.position.copy(v);if(i<4)m.scale.setScalar(.63);root.add(m)});
 const l=new THREE.PointLight(0xff6c24,38,9,1.7);l.position.set(0,13.8,0);root.add(l)
}
function kdLsKur(){
 const root=new THREE.Group();root.name='Kül Geçidi';root.position.z=LS_Z;
 kdLsUfuk(root);kdLsDag(root);kdLsHisar(root);
 const geo=new THREE.PlaneGeometry(116,128,232,256);geo.rotateX(-Math.PI/2);
 const p=geo.attributes.position,uv=geo.attributes.uv,c=[],ot=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),y=kdLsY(x,z),k=kdLsKenar(x,z);
  const iz=kdLsIz(x,z)+.34*Math.sin(z*1.7+x*.62),yol=kdLsKis((2.8-iz)*.8);
  p.setY(i,y);uv.setXY(i,(x+y*.33)/5,(z+y*.54)/5);
  const v=(.74+.1*Math.cos(x*.61+z*.26)*Math.cos(z*.53))*Math.max(.4,kdLsKis((k+5)*.22));
  c.push(v,v*.93,v*.86);ot.push(kdLsKis(1-yol)*kdLsKis((k+2)*.45),kdLsKis(-k*.65))
 }
 geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));geo.setAttribute('kdOt',new THREE.Float32BufferAttribute(ot,2));geo.computeVertexNormals();
 const mat=pbr('rocky_trail_02',1,{mat:{vertexColors:true}});
 const otTex=tex('aerial_grass_rock','diff',1,true),tasTex=tex('cliff_side','diff',1,true);
 mat.onBeforeCompile=sh=>{
  sh.uniforms.yamac={value:tasTex};sh.uniforms.cayir={value:otTex};
  sh.vertexShader='attribute vec2 kdOt;varying vec2 vOt;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvOt=kdOt;');
  sh.fragmentShader='uniform sampler2D yamac,cayir;varying vec2 vOt;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(cayir,vMapUv*.67).rgb,vOt.x);
   diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(yamac,vMapUv).rgb,vOt.y);`)
 };
 const yer=new THREE.Mesh(geo,mat);yer.receiveShadow=true;root.add(yer);
 const kor=canvasT(96,128,x=>{
  const g=x.createRadialGradient(48,64,1,48,64,48);
  for(const [a,b] of [[0,'#fffddb'],[.14,'#ffad38'],[.37,'#fa510687'],[1,'#b1310100']])g.addColorStop(a,b);
  x.fillStyle=g;x.fillRect(0,0,96,128)
 });
 const ates=new THREE.SpriteMaterial({map:kor,depthWrite:false,transparent:true,blending:THREE.AdditiveBlending});
 for(const d of [-1,1])for(const s of [-1,1]){
  const x=d*(-18+9*s),z=d*45;
  const fl=new THREE.Sprite(ates);fl.scale.set(1.9,3.4,1);fl.position.set(x,kdLsY(x,z)+.96,z);root.add(fl);
  const g=new THREE.PlaneGeometry(3,7,12,14),a=g.attributes.position;
  for(let i=0;i<a.count;i++){
   const u=a.getX(i),v=a.getY(i)-3.5;
   a.setY(i,v+Math.pow(-v/7,5)*(.75*Math.abs(u)+.34*Math.sin(19*u)))
  }
  kdLs.flags.push(g);
  const flag=new THREE.Mesh(g,new THREE.MeshStandardMaterial({side:THREE.DoubleSide,color:d>0?0xa42b1a:0x24517d,roughness:.92}));
  flag.position.set(d*(-18+s*6),31,d*49.95);flag.rotation.y=d<0?Math.PI:0;root.add(flag)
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
 await Promise.all(['modular_fort_01','namaqualand_cliff_01','boulder_01','dead_tree_trunk','stone_fire_pit','shrub_02'].map(async(id,i)=>{
  const g=(await loadModel(id+'_lod1')).scene;
  for(const d of [-1,1]){
   if(i===0){
    const n=s=>g.getObjectByName('modular_fort_01_'+s);
    koy(n('wall_thin_gate_01'),-18*d,53*d,10,6,3,d>0?0:Math.PI,-1);
    for(const s of [-1,1]){
     koy(n('tower_round'),(-18+s*6)*d,52.7*d,5.4,11,5.4,0,-.72);
     koy(n('wall_thick_straight_01'),(-18+s*10.6)*d,50*d,6,5,2.4,s*.68,-.9)
    }
   }
   if(i===1)for(const [x,z,w,h,a] of kdLsZirve){
    koy(g,d*x,d*z,w,h,w*.84,a,-kdLsY(d*x,d*z)-3)
   }
   if(i===2)for(let j=0;j<68;j++){
    const a=j*2.39996,r=j%2?18.4:14.4,x=j%2?r*Math.cos(a):-18+r*Math.cos(a),z=j%2?r*Math.sin(a):41+r*.93*Math.sin(a);
    if(kdLsKenar(x,z)>-.92||kdLsKenar(x,z)<-2.8)continue;
    koy(g,d*x,d*z,1.6,1.3+.42*Math.sin(j),1.5,a,-.68)
   }
   if(i===3)for(const [x,z] of [[-31,34],[-6,35],[7,16],[-15,-12],[-20,12]])koy(g,d*x,d*z,2.1,5+Math.cos(z),2.1,z,-.55);
   if(i===4&&d===1)for(const [x,z] of kdLsOcak)koy(g,x,z,1.72,.8,1.72,Math.atan2(z,x),.04);
   if(i===4)for(const x of [-27,-9])koy(g,d*x,45*d,1.4,.65,1.4);
   if(i===5)for(let j=0;j<80;j++){
    const x=32*Math.sin(j*13.28),z=j*.67;
    if(Math.abs(kdLsKenar(x,z))>1.5)continue;
    const r=.9+.35*Math.cos(j);koy(g,d*x,d*z,r,.65*r,r,j,-.23)
   }
  }
  ciz()
 }))
}
