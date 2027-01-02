// Kül Geçidi • oda kadrosu tek yetki kaynağıdır. Rütbe kimliklerini değiştirme.
const kdLs={on:'',want:'',no:0,down:0,seen:0,haber:0,root:null};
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
 kdLs.seen=kdMs();if(w?.acik)kdLsHazirla();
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
const kdLsHat=[[-18,60],[-34,58],[-47,54],[-57,47],[-60,39],[-58,32],[-51,28],[-43,30],[-36,32],[-30,29],[-27,23],[-32,17],[-33,12],[-29,9],[-23,7],[-13,4],[-5,1]];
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
function kdLsKenar(x,z,iz=kdLsIz(x,z)){
 const d=z<0?-1:1;
 const merkez=22.6-Math.hypot(x*.86,z)+.56*Math.cos(.55*x)*Math.cos(.45*z);
 const us=13.1-Math.hypot(x*d+18,(z*d-60)*1.1);
 return Math.max(merkez,us,3.15+.55*Math.cos(z*.7)-iz)
}
// Basamaklar ve yürüyüş yüksekliği aynı sekizgenin kenar uzaklığını kullanır.
const kdLsBasamak=[8.4,7.72,7.04],kdLsRise=.19;
const kdLsSekiz=(x,z)=>Math.max(Math.abs(x),Math.abs(z),(Math.abs(x)+Math.abs(z))*Math.SQRT1_2);
const kdLsOcak=Array.from({length:8},(_,i)=>{
 const a=(i+.5)*Math.PI/4;return [9.98*Math.cos(a),9.98*Math.sin(a)]
});
const kdLsSiper=[-1,1].flatMap(d=>[-5.6,0,5.6].map(x=>[x,d*17.6]));
// Kapı koordinatları: u içeri, v kapının sağına doğru. Açıklık iki yönde aynı.
function kdLsKapi(x,z,d){
 const u=(x*d+23)*.9701425-(z*d-7)*.2425356,v=Math.abs((x*d+23)*.2425356+(z*d-7)*.9701425);
 return Math.abs(u)<.62&&v>3.12&&v<7.6||Math.abs(u-2.7)<1.66&&Math.abs(v-6)<1.66
}
function kdLsYol(x,z){
 const a=Math.abs(x+(z<0?-18:18)),b=Math.abs(z);
 if(a>7.8&&a<10.2&&Math.abs(b-64)<1.18)return false;
 if(a<14&&b>69-(Math.max(0,a-6)*.43))return false;
 if(Math.abs(x)>66||kdLsKenar(x,z)<=0||kdLsKapi(x,z,1)||kdLsKapi(x,z,-1))return false;
 if(Math.abs(z)>21||Math.abs(x)>12)return true;
 return kdLsOcak.every(([a,b])=>(x-a)**2+(z-b)**2>.72)&&kdLsSiper.every(([a,b])=>(x-a)**2+(z-b)**2>1.85)
}
// Tek yüzeyli sırtlar. Ters yüz, iç kabuk ve kesik uçurum modeli yok.
const kdLsZirve=[[-12,34,17,12,33],[-21,39,13,10,28],[-3,30,12,13,23],[-36,43,10,7,24],[14,21,10,12,24],[33,11,13,10,21],[47,45,18,19,27]];
function kdLsY(x,z,k=kdLsKenar(x,z),floorOnly=false){
 if(!floorOnly&&Math.abs(x)<=8.4&&Math.abs(z)<=8.4){
  const a=kdLsSekiz(x,z);return 12+kdLsRise*kdLsBasamak.filter(r=>a<=r).length
 }
 const t=kdLsKis((Math.abs(z)-15)/39),r=Math.sin(x*.7+z*.48)*Math.cos(z*.71-x*.29);
 const h=12+4*t*t*(3-2*t)+.07*r*kdLsKis((Math.abs(z)-12)/6)*kdLsKis((52-Math.abs(z))/6);
 if(k>=-1.3)return h;
 const u=kdLsKis((-k-1.3)/6),noise=r+.36*Math.sin(x*1.87+z*.73);
 let peak=-5;
 for(const [a,b,w,l,v] of kdLsZirve){
  const dx=(z<0?-x:x)-a,dz=Math.abs(z)-b;
  if(Math.abs(dx)>w||Math.abs(dz)>l)continue;
  const q=dx*dx/(w*w)+dz*dz/(l*l);
  if(q<1)peak=Math.max(peak,(1-q)*(v+2.6*noise)-2)
 }
 return h+(peak-h)*u*u*(3-2*u)+noise*u*1.3
}
const kdLsAlan=()=>Math.hypot(Math.abs(P.x)-18,Math.abs(P.z-LS_Z)-60)<14?P.z>LS_Z?'A · Kızıl Burç':'B · Ayaz Burcu':Math.hypot(P.x*.86,P.z-LS_Z)<22.6?'Orta Meydan':'Uçurum Sırtı';
const kdLsYer=(taraf,i)=>{const d=taraf==='A'?1:-1;return [d*(-18+([0,-1,1,-2,2][i%5])*2.65),LS_Z+d*(65-2.5*Math.floor(i/5)),d>0?Math.PI+1.28:1.28]};
{const r=navRegion,h=H,w=walkable,s=inSafe,n=zoneName;
 navRegion=function(x,z){return z< -1600?kdLs.on&&Math.abs(z-LS_Z)<76&&Math.abs(x)<68?'gecit':'':r(x,z)};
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
 if(!kdLs.root){kdLsHazirla();while(!kdLs.build.next().done){}kdLs.build=null}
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
 if((!kdLs.test&&(!kdNet.live||t-kdLs.seen>12000||w?.key!==kdLs.on))||Math.abs(P.z-LS_Z)>76){kdLsDon();return}
 if(kdLs.down&&t>=kdLs.down){
  kdLs.down=kdHold=0;P.hp=S.hp;P.mp=S.mp;kdLsKonum(...kdLsYer(w.taraf,w.sira))
 }
 scene.fog.color.setHex(0xb4655b);scene.fog.density=.014;scene.environmentIntensity=.48;kdLs.saat.value=now;
 if(kdLs.water)kdLs.water.uniforms.uTime.value=now;
}}
{const o=drawMini;drawMini=function(){
 if(!kdLs.on)return o();
 const c=mm,w=kdLonDurum.sav;c.clearRect(0,0,180,180);c.save();c.translate(90,90);
 c.beginPath();c.arc(0,0,90,0,7);c.clip();c.fillStyle='#191619';c.fillRect(-90,-90,180,180);
 c.drawImage(kdLs.harita,-78*1.07,-87*1.07,156*1.07,174*1.07);
 c.textAlign='center';c.font='bold 14px sans-serif';c.fillStyle='#ffc095';c.fillText('A',-19,69);c.fillStyle='#b0e5ff';c.fillText('B',19,-60);
 function nokta(x,z,r,k){c.fillStyle=k;c.beginPath();c.arc(x*1.07,z*1.07,r,0,7);c.fill()}
 for(const [id,f] of kdFast)if(f.last&&!f.hide&&(kdLs.test||w?.a&&w?.b)&&(kdLs.test||Math.hypot(f.last.x-P.x,f.last.z-P.z)<=43||((w.taraf==="A"?w.a:w.b).includes(id)))&&(kdLs.test?f.testKey===kdLs.on&&kdMs()-f.at<3000:w.a.includes(id)||w.b.includes(id)))nokta(f.last.x,f.last.z-LS_Z,2.5,!kdLs.test&&w.a.includes(id)?'#ff7542':'#5cbfff');
 nokta(P.x,P.z-LS_Z,3.5,'#fffab7');c.restore()
}}

// Harita denetimi. Savaş anahtarları altı hex karakterdir, gm önekiyle kesişmez.
const kdLsNokta=[
 ['A · Kızıl Burç',-18,60,4.5],['A · Patika',-58,32,2.1],['A · Kapı',-29,9,1.8],
 ['Orta Meydan',0,0,1.8],['B · Kapı',29,-9,4.94],['B · Patika',58,-32,5.24],['B · Ayaz Burcu',18,-60,1.36]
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
    !Number.isFinite(x)||!Number.isFinite(z)||Math.abs(z)>75||!kdLsYol(x,z))return 'Çağrı geçersiz veya süresi doldu.';
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8,u=x+1.8*Math.cos(a),v=z+1.8*Math.sin(a);
  if(kdLsYol(u,v)&&Math.abs(kdLsY(u,v)-kdLsY(x,z))<1.4)return kdLsTestGir(key,host,[u,LS_Z+v,-Math.PI/2-a])
 }
 return 'Yakında uygun zemin yok.'
}
TABPERM.gecit='players';TABS.unshift(['gecit','Kül Geçidi']);kdAdmTabs.push('gecit');
{const old=admExtra;admExtra=function(t){
 if(t!=='gecit')return old(t);
 kdLsHazirla();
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
}
function kdLsSu(root,depth,n,m){
 const t=new THREE.DataTexture(depth,n,m,THREE.RGBAFormat);
 t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;
 const mat=kdLs.water=stableWaterMaterial(false,t),u=mat.uniforms;
 u.uGv.value.set(-.53,.157,-.833).normalize();u.uGun.value.setRGB(1.45,.58,.27);u.uSky3.value.set(.38,.9,.05);
 // Uzak dağların eteğine kadar suyu uzat, kıyı derinliğini yerinde tut.
 const plane=new THREE.PlaneGeometry(244,244),uv=plane.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,.5+(uv.getX(i)-.5)*244/156,.5+(uv.getY(i)-.5)*244/174);
 const su=new THREE.Mesh(plane,mat);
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
   const r=1/Math.hypot(x/(103+j*24),z/(108+j*24))+4*Math.sin(b*9);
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
// Sekizgen taş döşeme ve iki kanat. Üç ortak malzeme, gölgesiz sıcak zemin ışığı.
function kdLsMeydan(root){
 const stone=[],trim=[],wood=[],up=new THREE.Vector3(0,1,0);
 function add(list,g){list.push(g.index?g.toNonIndexed():g)}
 function disk(list,x,z,y,lo,hi,h,n=12){
  const g=new THREE.CylinderGeometry(hi,lo,h,n).rotateY(Math.PI/n).translate(x,y+h/2,z);
  const a=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<a.count;i++){
   if(Math.abs(g.attributes.normal.getY(i))>.98)uv.setXY(i,a.getX(i)/4,a.getZ(i)/4)
  }
  add(list,g)
 }
 function beam(list,a,b,r,s=r,n=10){
  const u=new THREE.Vector3(...a),v=new THREE.Vector3(...b),d=v.clone().sub(u);
  const g=new THREE.CylinderGeometry(s,r,d.length(),n);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up,d.normalize()));
  u.lerp(v,.5);add(list,g.translate(u.x,u.y,u.z))
 }
 const sec=1/Math.cos(Math.PI/8);
 kdLsBasamak.forEach((a,i)=>{
  const y=12+i*kdLsRise;
  disk(stone,0,0,y-.015,a*sec,a*sec,kdLsRise+.015,8);
  // İnce koyu bronz silme, basamağın üst yüzeyine taşmaz.
  const rim=new THREE.CylinderGeometry(a*sec+.008,a*sec+.008,.039,8,1,true);
  add(trim,rim.rotateY(Math.PI/8).translate(0,y+.124,0))
 });
 // Taşa gömülü pusula motifi.
 const top=12+kdLsRise*3+.006;
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,c=Math.cos(a),s=Math.sin(a),len=i%2?2.08:3.14;
  const points=[[.43,0],[1,.33],[len,0],[1,-.33]];
  const g=new THREE.BufferGeometry(),vs=[],uv=[];
  for(const j of [0,1,3,1,2,3]){
   const [x,z]=points[j];vs.push(c*x-s*z,top,s*x+c*z);uv.push(x,z)
  }
  g.setAttribute('position',new THREE.Float32BufferAttribute(vs,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();add(trim,g)
 }
 for(const [x,z] of kdLsOcak){
  disk(stone,x,z,11.95,.53,.42,.33,8);disk(trim,x,z,12.28,.4,.25,.15);
  disk(stone,x,z,12.43,.24,.19,.98,8);disk(trim,x,z,13.41,.25,.57,.31);
  disk(trim,x,z,13.72,.59,.59,.085);
  for(let j=0;j<6;j++){
   const a=j*Math.PI/3,c=Math.cos(a),s=Math.sin(a);
   beam(trim,[x+c*.49,13.62,z+s*.49],[x+c*.66,14.1,z+s*.66],.062,.007)
  }
 }
 for(const [x,z] of kdLsSiper){
  disk(stone,x,z,11.88,1.15,1.02,.4,8);disk(trim,x,z,12.28,.96,.89,.14,8);
  if(z>0){
   disk(stone,x,z,12.42,.69,.53,3.73,8);
   for(const y of [12.5,15.84,16.12])disk(trim,x,z,y,.78,.82,.14,8);
   disk(stone,x,z,16.26,.8,1.17,.41,8);
   disk(stone,x,z,16.67,1.18,1.18,.2,8)
  }else{
   for(const s of [-1,1]){
    beam(wood,[x+s*.85,12.4,z],[x+s*.85,15.34,z],.15);
    beam(wood,[x+s*.84,12.4,z-.63],[x+s*.84,13.73,z],.13);
    disk(trim,x+s*.85,z,15.34,.24,.025,.42,8);
    beam(trim,[x,14.13,z+s*.55],[x,14.13,z+s*.68],1.12,1.09,24);
    beam(stone,[x,14.13,z+s*.68],[x,14.13,z+s*.697],.96,.96,24);
    for(let j=0;j<16;j++){
     const t=j*Math.PI/8;
     beam(trim,[x+1.025*Math.cos(t),14.13+1.025*Math.sin(t),z+s*.67],[x+1.025*Math.cos(t),14.13+1.025*Math.sin(t),z+s*.72],.04,.03,6)
    }
   }
   beam(wood,[x,14.13,z-.55],[x,14.13,z+.55],1.09,1.09,24);
   beam(wood,[x-1,13.03,z],[x+1,13.03,z],.14)
  }
 }
 for(const s of [-1,1]){
  beam(wood,[-7,17.08,17.6+s*.47],[7,17.08,17.6+s*.47],.29);
  beam(trim,[7*s,17.08,17.6],[8*s,17.6,17.6],.42,.09)
 }
 for(const [list,id,col] of [[stone,'cobblestone_floor_08',0xc0b2a2],[wood,'medieval_wood',0x9c5037],[trim,'grey_roof_tiles',0xc49250]]){
  const geo=mergeGeometries(list),mat=pbr(id,1,{size:1,mat:{color:col,metalness:list===trim?.58:.04}});
  const o=new THREE.Mesh(geo,mat);o.receiveShadow=true;root.add(o);list.forEach(g=>g.dispose())
 }
}

function* kdLsHisar(root){
 const tomruk=[],demir=[],tahta=[],mesale=[],Y=new THREE.Vector3(0,1,0);
 function biriktir(a,g){a.push(g.index?g.toNonIndexed():g)}
 for(const d of [1,-1]){
  const nokta=(u,v)=>[d*(-23+(.9701425*u+.2425356*v)),d*(7-.2425356*u+.9701425*v)];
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
   kiris(kule(0,0,22.24),kule(0,0,23.39),.155,demir,.018);yield
  }
  for(const y of [17.43,17.95])kiris(p(0,-4.65,y),p(0,4.65,y),.29);
  for(let j=-6;j<=6;j++)kiris(p(0,j*.48,18.11),p(-.21,j*.48,18.72+.52*Math.cos(j*.55)),.154,tahta,.01)
 }
 for(const [a,id,color] of [[tomruk,'bark_brown_02',0xa5826b],[tahta,'medieval_wood',0xf0c89a],[demir,'grey_roof_tiles',0x615659]]){
  const g=mergeGeometries(a),m=new THREE.Mesh(g,pbr(id,1,{size:1,mat:{color,side:THREE.DoubleSide}}));
  m.castShadow=m.receiveShadow=true;root.add(m);a.forEach(o=>o.dispose());yield
 }
 // Giriş sahnesinin meşale gölgelendiricisi. Işık zemine işlenir, ek gölge geçişi yok.
 for(const [x,z] of kdLsOcak)mesale.push(new THREE.Vector3(x,13.71,z));
 for(const d of [-1,1])for(const x of [-27,-9])mesale.push(new THREE.Vector3(d*x,16.49,d*64));
 const g=new THREE.PlaneGeometry(1.54,2.35);g.translate(0,1.05,0);
 mesale.forEach((v,i)=>{
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({defines:kdMsTanim(),uniforms:{t:kdLs.saat,seed:{value:1.3+i*2.7},guc:{value:1},parla:{value:0},kat:{value:1},ton:{value:new THREE.Color(0,0,0)}},
   vertexShader:`varying vec2 vUv;void main(){vUv=uv;vec4 q=modelViewMatrix[3];q.xy+=position.xy*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*q;}`,
   fragmentShader:KD_MS_ALEV_FS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
  m.position.copy(v);if(i<4)m.scale.setScalar(.64);root.add(m)
 })
}
// Savaş kartı veya kontrol sekmesi açıldığında sınırlı süreli ön hazırlık.
function kdLsHazirla(){
 if(kdLs.root||kdLs.build)return;
 kdLs.build=kdLsKur();
 function step(){
  if(!kdLs.build)return;
  const end=performance.now()+4;
  do{if(kdLs.build.next().done){kdLs.build=null;return}}while(performance.now()<end);
  requestAnimationFrame(step)
 }
 requestAnimationFrame(step)
}
function* kdLsKur(){
 const root=new THREE.Group();root.name='Kül Geçidi';root.position.z=LS_Z;
 kdLsUfuk(root);kdLsDag(root);yield;yield* kdLsHisar(root);yield;kdLsMeydan(root);yield;
 const N=156,M=174,depth=new Uint8Array((N+1)*(M+1)*4),geo=new THREE.PlaneGeometry(N,M,N,M);geo.rotateX(-Math.PI/2);
 const p=geo.attributes.position,uv=geo.attributes.uv,c=[],ot=[],stone=[];
 const mini=document.createElement('canvas');mini.width=N+1;mini.height=M+1;
 const ctx=mini.getContext('2d'),im=ctx.createImageData(N+1,M+1);
 const rgb=[[33,59,69],[72,55,50],[157,125,87],[190,156,110]];

 for(let i=0;i<p.count;i++){
  if(i%1024===0)yield;
  const x=p.getX(i),z=p.getZ(i),dist=kdLsIz(x,z),k=kdLsKenar(x,z,dist),y=kdLsY(x,z,k,true);
  const j=(M-Math.floor(i/(N+1)))*(N+1)+i%(N+1);
  depth[j*4]=255*kdLsKis(-y/4);depth[j*4+1]=160*kdLsKis(1-Math.abs(y)*.6);
  const d=z<0?-1:1,bx=x*d+18,bz=z*d-60;
  const plaza=Math.min(Math.hypot(x*.86,z)*.64,Math.hypot(bx,bz))+.7*Math.sin(x*.88+z*.57);
  stone.push(kdLsKis((12-plaza)/4));
  let light=0;
  if(Math.abs(x)<15&&Math.abs(z)<15)for(const [a,b] of kdLsOcak)light+=1/(1+.38*((x-a)**2+(z-b)**2));
  light+=1/(1+.24*((Math.abs(bx)-9)**2+(bz-4)**2));
  const iz=dist+.34*Math.sin(z*1.7+x*.62),yol=kdLsKis((2.8-iz)*.8);
  im.data.set(rgb[y<0?0:k<=0?1:iz<1.6?3:2],i*4);im.data[i*4+3]=255;
  p.setY(i,y);uv.setXY(i,(x+y*.33)/5,(z+y*.54)/5);
  const v=(.74+.1*Math.cos(x*.61+z*.26)*Math.cos(z*.53))*Math.max(.4,kdLsKis((k+5)*.22));
  c.push(v+light*1.95,v*.93+light*.73,v*.86+light*.23);ot.push(kdLsKis(1-yol)*kdLsKis((k+2)*.45),kdLsKis(-k*.65))
 }
 ctx.putImageData(im,0,0);kdLs.harita=mini;
 // Tamamen suyun altında kalan üçgenleri çizim listesinden çıkar.
 const idx=geo.index.array,visible=[];
 for(let i=0;i<idx.length;i+=3){
  const a=idx[i],b=idx[i+1],c=idx[i+2];
  if(Math.max(p.getY(a),p.getY(b),p.getY(c))>=0)visible.push(a,b,c)
 }
 geo.setIndex(visible);yield;
 kdLsSu(root,depth,N+1,M+1);
 geo.setAttribute('kdStone',new THREE.Float32BufferAttribute(stone,1));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));geo.setAttribute('kdOt',new THREE.Float32BufferAttribute(ot,2));geo.computeVertexNormals();
 const mat=pbr('rocky_trail_02',1,{mat:{vertexColors:true}});
 const fieldTex=tex('cobblestone_floor_08','diff',1,true),otTex=tex('aerial_grass_rock','diff',1,true),tasTex=tex('cliff_side','diff',1,true);
 mat.onBeforeCompile=sh=>{
  sh.uniforms.avlu={value:fieldTex};sh.uniforms.yamac={value:tasTex};sh.uniforms.cayir={value:otTex};
  sh.vertexShader='attribute float kdStone;varying float vStone;attribute vec2 kdOt;varying vec2 vOt;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvOt=kdOt;vStone=kdStone;');
  sh.fragmentShader='varying float vStone;uniform sampler2D avlu,yamac,cayir;varying vec2 vOt;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(cayir,vMapUv*.67).rgb,vOt.x);
   diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(yamac,vMapUv).rgb,vOt.y);diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(avlu,vMapUv*1.45).rgb,vStone);`)
 };
 const yer=new THREE.Mesh(geo,mat);yer.receiveShadow=true;root.add(yer);
 root.visible=false;kdLs.root=root;scene.add(root);kdLsRuins(root).catch(e=>console.warn('Kül Geçidi',e))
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
 for(const id of ['stone_fire_pit','shrub_02']){
  const g=(await loadModel(id+'_lod1')).scene;
  for(const d of [-1,1]){
   if(id==='stone_fire_pit')for(const x of [-27,-9])koy(g,d*x,64*d,1.55,.68,1.55,0,-.08);
   else for(let j=0;j<160;j++){
    const x=58*Math.sin(j*13.28),z=j*.45,k=kdLsKenar(x,z);
    if(k<-.7||k>1.35)continue;
    const r=.9+.35*Math.cos(j);koy(g,d*x,d*z,r,.7*r,r,j,-.15)
   }
  }
  ciz()
 }
}
