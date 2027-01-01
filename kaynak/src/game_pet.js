/* =================== PET SİSTEMİ (297) ===================
   Yirmi altı pet, binek modellerinin (assets/binek/<kimlik>.glb) yavrusudur. Her petin kendi seviyesi, tecrübesi ve sahibini
   güçlendiren üç efsunu vardır. Pet yanındayken kazandığın tecrübenin yarısı kadar öğrenir, senden yüksek seviyeye çıkamaz.
   Seviye arttıkça gerçekten büyür: boyu iki buçuk katına çıkar, iri yavru başı yetişkin oranına döner, ışığı güçlenir. */
for(const k of Object.keys(PETS))delete PETS[k];
// Efsun satırı: [değer, ad, Sv. 1, seviye başına]. Değerler önceki petlerle aynıdır.
const KD_PET_EF={can:['hpp','Can',2,.13],sav:['defp','Savunma',2,.11],azalt:['reduce','Hasar azaltma',.5,.035],sp:['mpp','SP',2,.14],krit:['crit','Kritik vuruş',.5,.055],akce:['goldb','Akçe kazancı',4,.26],del:['pierce','Delici vuruş',.5,.055],hiz:['aspd','Saldırı hızı',1,.09],canavar:['vsmon','Canavara karşı',1.5,.11],tas:['vsstone','Kor Taşına karşı',2,.18],sald:['atkp','Saldırı',1.5,.11],patron:['vsboss','Patrona karşı',2,.13],emme:['leech','Can emme',.3,.022]};
const kdPetEf=s=>s.split(' ').map(k=>KD_PET_EF[k]);
Object.assign(PETS,{
 kor:{n:'Kor Tay',tur:'Kor tayı',price:8000,lvl:3,col:0xff5a24,c:'#ffa878',b:kdPetEf('sald can tas')},
 deniz:{n:'Derin Kabuk',tur:'Deniz kaplumbağası',price:8000,lvl:3,col:0x40f0dc,c:'#8ff0e4',b:kdPetEf('can sav azalt')},
 gunes:{n:'Güneş Kervanı',tur:'Çöl devesi',price:10000,lvl:4,col:0xffb428,c:'#ffd98a',b:kdPetEf('can akce sp')},
 tutulma:{n:'Tutulma Tilkisi',tur:'Ruh tilkisi',price:12000,lvl:5,col:0xff3030,c:'#ffa090',autoGold:true,b:kdPetEf('sp krit akce')},
 kurt:{n:'Ay Kurdu',tur:'Ay kurdu',price:14000,lvl:6,col:0x5aa8ff,c:'#a8d0ff',b:kdPetEf('sald hiz canavar')},
 hilal:{n:'Hilal Pençesi',tur:'Ay kedisi',price:16000,lvl:7,col:0xa88cff,c:'#cdbcff',b:kdPetEf('krit hiz sp')},
 yilan:{n:'Zehir Anası',tur:'Zehir örümceği',price:18000,lvl:8,col:0x5cf07a,c:'#a4f0b0',b:kdPetEf('del hiz canavar')},
 geyik:{n:'Yıldız Boynuz',tur:'Yıldız geyiği',price:18000,lvl:8,col:0xffc048,c:'#ffdc98',b:kdPetEf('sp can azalt')},
 yarasa:{n:'Kan Yabanı',tur:'Yaban domuzu',price:20000,lvl:9,col:0xff2a40,c:'#ff9aa4',b:kdPetEf('can emme tas')},
 buz:{n:'Ayaz Hayaleti',tur:'Hayalet tay',price:22000,lvl:10,col:0x9adcff,c:'#c4ecff',b:kdPetEf('sp azalt krit')},
 zincir:{n:'Kor Boğa',tur:'Kor buzağısı',price:24000,lvl:11,col:0xff3a34,c:'#ff9c96',b:kdPetEf('sald sav tas')},
 bronz:{n:'Tunç Örücü',tur:'Tunç örümcek',price:26000,lvl:12,col:0xff7a30,c:'#ffb688',b:kdPetEf('tas sav can')},
 kuzgun:{n:'Gece Kuzgunu',tur:'Gece kuzgunu',price:26000,lvl:12,col:0xff2440,c:'#d8c4e6',autoGold:true,b:kdPetEf('krit del akce')},
 sovalye:{n:'Işık Pençesi',tur:'Beyaz kaplan',price:30000,lvl:13,col:0xffdc70,c:'#ffeab0',b:kdPetEf('sald sav krit')},
 firtina:{n:'Fırtına Kristali',tur:'Kristal yaratık',price:32000,lvl:14,col:0x6ac4ff,c:'#aee0ff',b:kdPetEf('hiz del patron')},
 saat:{n:'Çarklı Tekboynuz',tur:'Çarklı tekboynuz',price:34000,lvl:14,col:0x4ce4f8,c:'#a4f2fc',b:kdPetEf('hiz krit sav')},
 abis:{n:'Abis Akrebi',tur:'Derinlik akrebi',price:36000,lvl:15,col:0x48f4e8,c:'#9cf6ee',b:kdPetEf('del canavar emme')},
 anka:{n:'Alev Grifonu',tur:'Alev grifonu',price:40000,lvl:16,col:0xff6a20,c:'#ffb082',b:kdPetEf('sald krit canavar')},
 diken:{n:'Diken Ejderi',tur:'Dikenli ejder',price:40000,lvl:15,col:0xff2c3c,c:'#ff9ca0',b:kdPetEf('sald patron emme')},
 seytan:{n:'Üç Başlı Bekçi',tur:'Üç başlı enik',price:46000,lvl:18,col:0xff4a14,c:'#ffa27c',b:kdPetEf('sald canavar emme')},
 melek:{n:'Matem Atı',tur:'Matem tayı',price:46000,lvl:18,col:0xff2038,c:'#ff9aa6',b:kdPetEf('emme krit can')},
 bosluk:{n:'Boşluk Dişi',tur:'Boşluk yırtıcısı',price:50000,lvl:20,col:0xa85cff,c:'#d2aeff',b:kdPetEf('del patron sp')},
 bicici:{n:'Kan Kanadı',tur:'Kan kanatlısı',price:50000,lvl:20,col:0xff2a3c,c:'#ff9ea6',b:kdPetEf('sald del emme')},
 gok:{n:'Gök Grifonu',tur:'Gök grifonu',price:56000,lvl:22,col:0x4ab4ff,c:'#a2d8ff',b:kdPetEf('sald sav patron')},
 ilahi:{n:'Mabet Pegası',tur:'Kutsal tay',price:60000,lvl:24,col:0xffb040,c:'#ffd8a0',b:kdPetEf('can azalt patron')},
 goksel:{n:'Göksel Yaprak',tur:'Zarif ejder',price:60000,lvl:24,col:0xd8b4ff,c:'#ead6ff',b:kdPetEf('sp patron krit')}
});
const KD_PET_MAX=100,KD_PET_EVRE=[[1,'Yavru'],[10,'Genç'],[25,'Yetişkin'],[50,'Kadim']];
const kdPetStage=l=>l>=50?3:l>=25?2:l>=10?1:0;
const kdPetNeed=l=>Math.round(need(l)*1.5);// tecrübenin yarısını aldığı için sahibinden üç kat yavaş büyür
// Bineğin boyuna oran: Sv. 1'de .25, Sv. 100'de .64. Her evrede ayrıca belirgin bir adım vardır.
const kdPetScale=l=>.25+.27*(1-Math.exp(-(l-1)/30))/(1-Math.exp(-99/30))+.04*kdPetStage(l);
const kdPetBas=l=>1.42-.36*Math.min(1,(l-1)/60);
const kdPetCm=l=>Math.round(kdPetScale(l)*215);
const kdPetVal=(b,l)=>Math.round((b[2]+b[3]*(l-1))*100)/100;
function kdPetData(id,p=P){p.petb??={};const d=p.petb[id];return p.petb[id]=d&&Number.isFinite(d.lvl)?d:{lvl:1,exp:0,born:Date.now(),name:''}}
const kdPetOwn=id=>!!PETS[id]&&(P.mats?.['pet_'+id]||0)>0;
const kdPetTur=(id,l)=>(l<10?'Yavru ':'')+PETS[id].n,kdPetName=id=>P.petb?.[id]?.name||kdPetTur(id,P.petb?.[id]?.lvl||1);
for(const [id,p] of Object.entries(PETS))MATDEF['pet_'+id]={n:'Pet: '+p.n,c:p.c,d:p.tur+'. Sağ tıkla: yanına çağır ya da geri gönder.',pet:id,img:'ic_pet_'+id+'.webp',act:'Çağır · Gönder',group:'beast'};
/* ---- model: binek kostümünün dosyası, sade geometriyle. Aynı dosya binekle paylaşılır, ikinci kez inmez. ---- */
const kdPetClock={value:0};
const KD_PET_HALO='varying vec2 vUv;uniform float uAge,uK;uniform vec3 uBase,uHi;void main(){vec2 p=vUv*2.-1.;float r=length(p),a=atan(p.y,p.x);float g=exp(-r*r*5.)*.30*uK;float q=exp(-pow((r-.72)/.018,2.))*(.35+.65*pow(abs(sin(a*2.+uAge*.7)),3.))+exp(-pow((r-.60)/.010,2.))*pow(abs(sin(a*3.-uAge*.9)),6.);gl_FragColor=vec4(mix(uBase,uHi,q),(g+q*.55*step(1.5,uK))*(1.-smoothstep(.85,1.,r)));}';
// Çağrı biçimi eskisiyle aynıdır (loop / once('joy') / update); klipler bineğin kendi klipleridir.
class KdPetAnim{
 constructor(q){this.q=q;this.ad='idle';this.hz=1;this.joy=0;this.bir=0}
 loop(n,hz=1){this.ad=n;this.hz=hz}once(n){if(n==='joy')this.joy=1}reset(){}
 update(dt){
  const q=this.q,b=q.b;this.joy=Math.max(0,this.joy-dt/1.05);q.zip=Math.max(0,(q.zip||0)-dt);
  const J=this.joy>0?Math.abs(Math.sin(Math.PI*2*(1-this.joy)))*.55:0,h=q.zip>0?Math.abs(Math.sin(Math.PI*2*(1-q.zip/.62)))*.40:0,z=Math.max(J,h);
  b.an.loop(this.ad,this.hz);this.bir+=dt;const uz=Math.hypot(camera.position.x-q.obj.position.x,camera.position.z-q.obj.position.z);
  if(uz<26||frameN%3===0){b.an.update(this.bir);this.bir=0}
  const k=kdPetBas(q.lvl);for(const n of ['head','hd1','hd2'])b.B[n]?.scale.setScalar(k);
  q.inner.position.y=z;q.inner.rotation.x=-z*.28;const e=b.isi*(.86+.16*kdPetStage(q.lvl))*(1+.24*Math.sin(now*2.7+q.obj.id));for(const m of b.mats)m.emissiveIntensity=e}}
async function kdPetMake(id,lvl=1,uzak=false){
 const g=await kdBkYukle(id),d=KD_KOSTUM_ID.get(id+'_binek'),b=kdBkKur(g,d),root=new THREE.Group(),inner=new THREE.Group(),D=PETS[id],kal=Math.pow(Math.max(.75,d.kal),.55);inner.add(b.obj);root.add(inner);
 b.obj.traverse(o=>{if(!o.isMesh)return;const L=typeof LODG!=='undefined'&&LODG.get(o.geometry);if(L)o.geometry=(uzak?L[2]:L[1])||L[1]||o.geometry;o.castShadow=!uzak&&Q.shadow!=='none'});
 const halo=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.6).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:{uAge:kdPetClock,uK:{value:0},uBase:{value:new THREE.Color(D.col)},uHi:{value:new THREE.Color(D.col).lerp(new THREE.Color(1,1,1),.5)}},vertexShader:KD_FX_VS,fragmentShader:KD_PET_HALO,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));halo.position.y=.10;halo.renderOrder=2;root.add(halo);
 const q={id,b,obj:root,inner,ry:0,lvl:0,zip:0,zT:4+Math.random()*6,uzak,
  level(l){this.lvl=l;const s=kdPetStage(l);this.size=kdPetScale(l)/kal;halo.material.uniforms.uK.value=s;halo.visible=s>0;return this},
  free(){kdBkYik(b);halo.geometry.dispose();halo.material.dispose()}};
 q.an=new KdPetAnim(q);return q.level(lvl)}
/* ---- geçiş: ışık burgusu ile belirir, aynı yolla kaybolur ---- */
const KD_PET_PUFF=`varying vec2 vUv;uniform float uAge,uDir;uniform vec3 uBase,uHi;float h(float n){return fract(sin(n*91.7)*43758.5);}
void main(){vec2 p=vUv*2.-1.;float t=mix(1.-uAge,uAge,step(0.,uDir)),v=0.,k=0.;float f=smoothstep(0.,.08,uAge)*(1.-smoothstep(.72,1.,uAge));
 for(int i=0;i<3;i++){float y=(p.y+.9)/1.7;float a=y*7.5+float(i)*2.094+uAge*9.;float w=(.50-.34*y)*(1.-.35*t);float x=sin(a)*w;float d=.55+.45*cos(a);v+=exp(-pow((p.x-x)/.045,2.))*d*smoothstep(0.,.08,y)*(1.-smoothstep(.55+.4*t,.7+.45*t,y));}
 for(int i=0;i<14;i++){float n=float(i);vec2 q=vec2((h(n)-.5)*1.1*(1.-.4*t),-.85+1.6*fract(h(n+3.)+uAge*(.5+.5*h(n+7.))));float d=length(p-q);k+=exp(-d*d*900.)*1.2+exp(-d*d*150.)*.16;}
 float b=exp(-pow(p.x/.34,2.))*exp(-pow((p.y+.35)/.55,2.))*(1.-abs(uAge*2.-1.))*.75;float r=exp(-pow((length(vec2(p.x,(p.y+.82)*3.2))-.65*t-.1)/.07,2.))*.7;
 vec3 c=mix(uBase,uHi,clamp(v*.5+k+b*.6,0.,1.));gl_FragColor=vec4(c,min(.92,(v*.55+k+b+r)*f));}`;
function kdPetPuff(x,y,z,col,dir,s=1){
 const c=new THREE.Color(col),m=new THREE.Mesh(KD_MAGIC_ORB_GEO,kdFxMaterial({base:c,hi:c.clone().lerp(new THREE.Color(1,1,1),.65)},KD_FX_VS,KD_PET_PUFF,{uDir:{value:dir}}));m.position.set(x,y+.85*s,z);m.scale.setScalar(2.1*s);m.renderOrder=8;
 kdFxAdd(m,.85,false,q=>{q.rotation.set(0,Math.atan2(camera.position.x-q.position.x,camera.position.z-q.position.z),0)},{priority:1});m.scale.setScalar(2.1*s)}
/* ---- çağırma, takip ---- */
// Petin üstünde seviyesi ve adı yazar; karşı oyuncunun petinde de görünür.
function kdPetTag(q){
 const far=dead||Math.hypot(q.x-camera.position.x,q.z-camera.position.z)>45,l=q.tag??=(()=>{const e=document.createElement('div');e.className='kd-pet-tag';$('#hud').appendChild(e);return e})();
 const name=P.petAd||kdPetName(q.id),key=q.lvl+name;if(q.tagKey!==key){q.tagKey=key;l.innerHTML='<b>Sv. '+q.lvl+'</b> ';l.append(name);l.style.color=PETS[q.id].c}
 const v=kdPetV.set(q.x,q.obj.position.y+2.15*(q.vis||q.size)+.12,q.z).project(camera),on=!far&&v.z<1&&v.z>-1&&!(q.born<.6);
 l.style.display=on?'':'none';if(on)l.style.transform='translate(-50%,-100%) translate('+((v.x*.5+.5)*innerWidth).toFixed(1)+'px,'+((-v.y*.5+.5)*innerHeight).toFixed(1)+'px)'}
const kdPetV=new THREE.Vector3();
const kdPetGone=[];// kaybolurken küçülen petler
function kdPetDrop(fx=true){if(!pet)return;const q=pet;pet=null;q.tag?.remove();if(!fx||!q.free){scene.remove(q.obj);q.free?.();return}kdPetPuff(q.x,q.obj.position.y,q.z,PETS[q.id].col,-1,q.size*2);kdPetGone.push({q,t:.5});if(!kdReplay)playSnd('pick',q.x,q.z,.5)}
// At yerdeyken sağ arkayı o tutar: pet sola geçer.
const kdPetYer=()=>{const at=!mount&&!!(kdCur?kdCur.atY?.m:typeof AT!=='undefined'&&AT?.m),g=(1.35+(mount?.9:0))*(at?-1:1);return [P.x-Math.sin(face)*1.5+Math.cos(face)*g,P.z-Math.cos(face)*1.5-Math.sin(face)*g]};
function kdPetPlace(q){const [a,c]=kdPetYer(),ok=moveOk(P.x,P.z,a,c);Object.assign(q,{x:ok?a:P.x,z:ok?c:P.z,face,born:0,gT:1,hiz:0});q.obj.position.set(q.x,gY(q.x,q.z),q.z);q.obj.rotation.y=face;q.obj.scale.setScalar(.01);scene.add(q.obj);pet=q;q.an.loop('idle');kdPetPuff(q.x,q.obj.position.y,q.z,PETS[q.id].col,1,q.size*2)}
summonPet=async function(id){
 const my=++pSeq;if(!id||!PETS[id]){kdPetDrop();P.pet=null;calc();kdPetRefresh();return}
 if(!kdPetOwn(id))return;kdPetDrop();let q;try{q=await kdPetMake(id,kdPetData(id).lvl)}catch(e){log('Pet modeli yüklenemedi.','#ff8a70');console.warn(e);return}
 if(my!==pSeq||!started){q.free();return}P.pet=id;kdPetPlace(q);playSnd('book',P.x,P.z,.5);calc();kdPetRefresh()};
function kdPetToggle(id){if(!started||dead)return;const on=pet?.id===id;log(on?kdPetName(id)+' dinlenmeye çekildi.':kdPetName(id)+' yanında.',PETS[id].c);summonPet(on?null:id).then(save)}
tickPet=function(dt){
 if(!pet)return;const q=pet,D=PETS[q.id];if(!D||!q.inner)return;
 q.born=Math.min(1,(q.born||0)+dt/.55);const k=q.born,pop1=k<1?k*k*(3-2*k)*(1+.18*Math.sin(k*Math.PI)):1;q.vis=(q.vis??q.size)+(q.size-(q.vis??q.size))*Math.min(1,dt*2.5);q.obj.scale.setScalar(Math.max(.01,q.vis*pop1));
 const [tx,tz]=kdPetYer(),dx=tx-q.x,dz=tz-q.z,d=Math.hypot(dx,dz);let v=0,don=0;
 if(d>32){q.x=tx;q.z=tz;kdPetPuff(q.x,gY(tx,tz),q.z,D.col,1,q.size*2)}
 else if(d>(q.go?.35:1.4)){q.go=true;v=Math.min(d*2.7,d>5?17:Math.max(1.7,CFG.player.walk*(1+(S.mspd||0)/100)*1.1));const w=Math.atan2(dx,dz)-q.face;q.face+=Math.atan2(Math.sin(w),Math.cos(w))*(1-Math.exp(-dt*9))}
 else{q.go=false;if(!moving){const w=Math.atan2(P.x-q.x,P.z-q.z)-q.face,f=Math.atan2(Math.sin(w),Math.cos(w));if(Math.abs(f)>.5||q.don&&Math.abs(f)>.08){don=1;q.face+=Math.sign(f)*Math.min(Math.abs(f),2.4*dt)}}}
 q.don=don;q.hiz+=(v-q.hiz)*(1-Math.exp(-dt*(v>q.hiz?7:11)));if(q.hiz>.05&&d>.01){const s=Math.min(d,q.hiz*dt);q.x+=dx/d*s;q.z+=dz/d*s}
 // durunca arada bir sevinçle zıplar
 if(!q.go&&q.hiz<.2){q.zT-=dt;if(q.zT<0){q.zT=7+Math.random()*9;q.zip=.62}}else q.zT=Math.max(q.zT,2.5);
 const uz=Math.hypot(camera.position.x-q.x,camera.position.z-q.z);q.obj.visible=uz<(q.uzak?45:90);q.obj.position.set(q.x,gY(q.x,q.z),q.z);q.obj.rotation.y=q.face;
 // klip hızı ilerlemeye eşittir: küçük pet daha sık adım atar, ayağı kaymaz
 const H=q.b.d.hiz,ad=q.hiz>2.3?'run':q.hiz>.16?'walk':don?'turn':'idle';q.an.loop(ad,ad==='run'?clamp(q.hiz/(H[1]*q.vis),.8,2.1):ad==='walk'?clamp(q.hiz/(H[0]*q.vis),.8,2.4):ad==='turn'?1.4:1.15);
 if(q.obj.visible)q.an.update(dt);kdPetTag(q);
 if(D.autoGold&&!kdReplay){q.gT=(q.gT||0)-dt;if(q.gT<=0){q.gT=.5;for(const o of DROPS)if(o.d&&o.d.kind==='gold'&&Math.hypot(o.x-P.x,o.z-P.z)<9){pickDrop(o);break}}}};
{const old=update;update=function(dt){kdPetClock.value+=dt;old(dt);for(let i=kdPetGone.length-1;i>=0;i--){const g=kdPetGone[i];g.t-=dt;if(g.t<=0){scene.remove(g.q.obj);g.q.free();kdPetGone.splice(i,1)}else{g.q.obj.scale.setScalar(Math.max(.01,g.q.size*(g.t/.5)));g.q.obj.rotation.y+=dt*9;g.q.an.update(dt)}}}}
/* ---- gelişim ---- */
function kdPetGain(x){
 const id=P.pet;if(!pet||!id||!(x>0)||dead)return;const d=kdPetData(id);if(d.lvl>=KD_PET_MAX)return;
 if(d.lvl>=P.lvl){d.exp=Math.min(kdPetNeed(d.lvl)-1,d.exp+x);return}
 d.exp+=x;let up=0;while(d.lvl<Math.min(P.lvl,KD_PET_MAX)&&d.exp>=kdPetNeed(d.lvl)){d.exp-=kdPetNeed(d.lvl);d.lvl++;up++}
 if(d.lvl>=KD_PET_MAX)d.exp=0;else d.exp=Math.min(d.exp,kdPetNeed(d.lvl)-1);
 if(up){const was=kdPetStage(d.lvl-up),st=kdPetStage(d.lvl);pet.level(d.lvl);pet.an.once('joy');ringFx(pet.x,gY(pet.x,pet.z)+.2,pet.z,2.6,PETS[id].col,.8);pillarFx(pet.x,pet.z,PETS[id].col);playSnd('book',pet.x,pet.z,.7);
  log(kdPetName(id)+' seviye '+d.lvl+' oldu.',PETS[id].c);if(st>was)banner(kdPetName(id)+' büyüdü: '+KD_PET_EVRE[st][1]);calc();save()}
 kdPetRefresh()}
{const old=gainExp;gainExp=function(x){old(x);if(!kdReplay)kdPetGain(Math.round(x*.5))}}
// Yüzdeli efsunlar karakterin son değerine eklenir.
function kdPetBonus(s,p=P){const id=p.pet;if(!id||!PETS[id]||!pet||pet.id!==id)return;const l=kdPetData(id,p).lvl;
 for(const b of PETS[id].b){const v=kdPetVal(b,l),q={hpp:'hp',mpp:'mp',atkp:'atk',defp:'def'}[b[0]];if(q)s[q]=Math.round(s[q]*(1+v/100));else s[b[0]]=(s[b[0]]||0)+v}}
{const old=calc;calc=function(){old();if(S&&P&&!kdReplay)kdPetBonus(S)}}
/* ---- eski kayıt: kaldırılan beş petin sahibi seviyesi, tecrübesi ve verdiği adla yeni petine kavuşur; peşindeki yavru binek de pete dönüşür ---- */
const KD_PET_ESKI={kaplumbaga:'deniz',tilki:'tutulma',orumcek:'yilan',golem:'bronz',ejder:'diken'};
function kdPetTasi(p){
 if(!p)return;p.mats??={};if(Array.isArray(p.pets)){if(p.pets.includes('fox'))p.mats.pet_tilki=1;if(p.pets.includes('fowl'))p.gold=(p.gold||0)+3000;delete p.pets;p.pet=p.pet==='fox'?'tilki':null}
 for(const [e,y] of Object.entries(KD_PET_ESKI)){
  if(p.mats['pet_'+e]>0)p.mats['pet_'+y]=Math.max(1,p.mats['pet_'+y]|0);delete p.mats['pet_'+e];
  const d=p.petb?.[e];if(d){if(!(p.petb[y]?.lvl>d.lvl))p.petb[y]=d;delete p.petb[e]}if(p.pet===e)p.pet=y}
 if(typeof p.yavru==='string'&&PETS[p.yavru]){p.mats['pet_'+p.yavru]=Math.max(1,p.mats['pet_'+p.yavru]|0);p.pet||=p.yavru}delete p.yavru;
 if(p.pet&&!(PETS[p.pet]&&p.mats['pet_'+p.pet]>0))p.pet=null}
{const old=migrateP;migrateP=function(){old();kdPetTasi(P)}}
{const old=backToSelect;backToSelect=function(){pSeq++;kdPetDrop(false);old()}}
/* ---- pencere (P) ---- */
let kdPetSel=null,kdPetBye=0;
const kdPetIcon=id=>'<img src="assets/ui/ic_pet_'+id+'.webp" alt="" draggable="false">';
function kdPetBonusRows(id,l){return PETS[id].b.map(b=>{const v=kdPetVal(b,l),n=kdPetVal(b,Math.min(KD_PET_MAX,l+10));return '<div><dt>'+b[1]+'</dt><dd>+%'+v.toLocaleString('tr-TR')+'</dd><small>+10 Sv: %'+n.toLocaleString('tr-TR')+'</small></div>'}).join('')}
// Büyüme çizgisi: dört evre, gerçek boy oranıyla
const kdPetBuyume=l=>{const st=kdPetStage(l);return '<h4 class="kd-pet-h">Büyüme</h4><div class="kd-pet-evre">'+KD_PET_EVRE.map((e,i)=>'<div class="'+(i===st?'on':i<st?'gec':'')+'"><i style="--b:'+(kdPetScale(i===st?l:e[0])/kdPetScale(100)*100).toFixed(0)+'%"></i><b>'+e[1]+'</b><small>'+(i===st?kdPetCm(l)+' cm':'Sv. '+e[0])+'</small></div>').join('')+'</div>'};
function kdPetRender(){
 const w=$('#wPet');if(!w||w.hidden||!started)return;const own=Object.keys(PETS).filter(kdPetOwn),B=$('#petBd');if(document.activeElement?.id==='petAd')return;
 if(!own.length){B.innerHTML='<p class="kd-pet-bos">Henüz petin yok. Köydeki <b>Hayvan Terbiyecisi İlay</b> yirmi altı farklı yavru satıyor.</p><div class="kd-pet-vitrin">'+Object.entries(PETS).map(([id,p])=>'<figure>'+kdPetIcon(id)+'<figcaption>'+esc(p.n)+'</figcaption></figure>').join('')+'</div>';return}
 if(!own.includes(kdPetSel))kdPetSel=P.pet&&own.includes(P.pet)?P.pet:own[0];
 const id=kdPetSel,D=PETS[id],d=kdPetData(id),st=kdPetStage(d.lvl),n=kdPetNeed(d.lvl),r=d.lvl>=KD_PET_MAX?1:d.exp/n,on=pet?.id===id,full=d.lvl>=P.lvl&&d.lvl<KD_PET_MAX,days=Math.floor((Date.now()-d.born)/864e5);
 B.innerHTML='<div class="kd-pet-top"><div class="kd-pet-por" style="--pc:'+D.c+'">'+kdPetIcon(id)+'</div><div class="kd-pet-ad"><b style="color:'+D.c+'">'+KD_PET_EVRE[st][1]+'</b><input id="petAd" maxlength="16" value="'+esc(kdPetName(id))+'" aria-label="Pet adı" title="Adını değiştir"><small>'+esc(D.tur)+'</small></div></div>'+
 '<div class="kd-pet-uc"><div><h4>Seviye</h4><b>'+d.lvl+'</b></div><div class="kd-pet-tp"><h4>Tecrübe</h4><span title="%'+(r*100).toFixed(1)+'">'+[0,1,2,3,4].map(i=>'<i style="--f:'+Math.max(0,Math.min(1,r*5-i))*100+'%"></i>').join('')+'</span><small>'+(d.lvl>=KD_PET_MAX?'En yüksek seviye':full?'Önce sen seviye atla':'%'+(r*100).toFixed(1)+' · '+fmt(Math.floor(d.exp))+' / '+fmt(n))+'</small></div><div><h4>Yaş</h4><b>'+(days?days+' gün':'Yeni')+'</b></div></div>'+
 kdPetBuyume(d.lvl)+'<h4 class="kd-pet-h">Sana verdiği efsunlar</h4><dl class="kd-pet-b'+(on?' on':'')+'">'+kdPetBonusRows(id,d.lvl)+'</dl><p class="kd-pet-not">'+(on?'Efsunlar etkin.':'Efsunlar pet yanındayken işler.')+(D.autoGold?' Yerdeki akçeyi kendisi toplar.':'')+'</p>'+
 '<button class="mb kd-pet-go" data-petgo="'+id+'">'+(on?'Geri gönder':'Yanına çağır')+'</button><div class="kd-pet-raf">'+own.map(k=>'<button type="button" data-petsel="'+k+'" class="'+(k===id?'sel':'')+(pet?.id===k?' on':'')+'" title="'+esc(kdPetName(k))+' · Sv. '+kdPetData(k).lvl+' · Sağ tık: çağır ya da gönder" style="--pc:'+PETS[k].c+'">'+kdPetIcon(k)+'<span>'+kdPetData(k).lvl+'</span></button>').join('')+'</div>';
}
function kdPetRefresh(){if(!kdReplay){kdPetRender();if(!$('#wInv').hidden)renderInv();if(!$('#wChar').hidden)kdRenderCharacter();updHud()}}
{const old=renderWin;renderWin=function(id){if(id==='wPet')kdPetRender();else old(id)}}
{const old=closeAll;closeAll=function(){old();$('#wPet').hidden=true}}
{const old=refreshWins;refreshWins=function(){old();kdPetRender()}}
$('#wPet').addEventListener('click',e=>{const b=e.target.closest('[data-petgo],[data-petsel]');if(!b)return;if(b.dataset.petgo)kdPetToggle(b.dataset.petgo);else{kdPetSel=b.dataset.petsel;kdPetRender()}});
$('#wPet').addEventListener('contextmenu',e=>{e.preventDefault();const b=e.target.closest('[data-petsel],[data-petgo]');if(b){kdPetSel=b.dataset.petsel||b.dataset.petgo;kdPetToggle(kdPetSel)}});
$('#wPet').addEventListener('change',e=>{if(e.target.id!=='petAd'||!kdPetSel)return;kdPetData(kdPetSel).name=e.target.value.replace(/[<>]/g,'').trim().slice(0,16);e.target.blur();save();kdPetRender()});
$('#wPet').addEventListener('keydown',e=>{if(e.target.id==='petAd'){e.stopPropagation();if(e.key==='Enter')e.target.blur()}});
// Dünyadaki pete sağ tıklamak onu geri gönderir.
function kdPetPick(x,y){if(!pet||pet.born<1)return false;const s=pet.size,p=pet.obj.position,a=new THREE.Vector3(p.x,p.y+.9*s,p.z).project(camera);if(a.z>1||a.z<-1)return false;const b=new THREE.Vector3(p.x,p.y+2.0*s,p.z).project(camera),r=Math.max(16,Math.abs(b.y-a.y)*innerHeight*.55);if(Math.hypot((a.x*.5+.5)*innerWidth-x,(-a.y*.5+.5)*innerHeight-y)>r)return false;kdPetToggle(pet.id);return true}
/* ---- İlay'ın tezgâhı ---- */
{const old=renderSysBody;renderSysBody=function(){if(sysKind!=='pets')return old();if($('#wSys').hidden)return;$('#sysT').textContent='Hayvan Terbiyecisi İlay';
 $('#sysBd').innerHTML='<div class="kd-market-head"><b>'+fmt(P.gold)+' akçe</b><span>Pet penceresi: P</span></div><div class="kd-pet-pazar">'+Object.entries(PETS).map(([id,p])=>{const own=kdPetOwn(id);return '<article style="--pc:'+p.c+'">'+kdPetIcon(id)+'<div><b>'+esc(own?kdPetName(id):kdPetTur(id,1))+'</b><small>'+esc(p.tur)+' · Sv. '+p.lvl+'+</small><p>'+p.b.map(b=>esc(b[1])).join(' · ')+(p.autoGold?' · akçeyi toplar':'')+'</p></div>'+(own?'<button class="mb" data-petgo2="'+id+'">'+(pet?.id===id?'Gönder':'Çağır')+'</button>':'<button class="mb" data-petal="'+id+'" '+(P.lvl<p.lvl||P.gold<p.price?'disabled':'')+'>'+fmt(p.price)+' akçe</button>')+'</article>'}).join('')+'</div><p class="note">Petin seninle avlanır, seviye atladıkça büyür ve efsunları güçlenir.</p>'}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-petal],[data-petgo2]');if(!b||sysKind!=='pets'||$('#wSys').hidden)return;
 if(b.dataset.petgo2){kdPetToggle(b.dataset.petgo2);setTimeout(renderSysBody,700);return}
 const id=b.dataset.petal,p=PETS[id];if(!p||kdPetOwn(id)||P.gold<p.price||P.lvl<p.lvl)return;P.gold-=p.price;P.mats['pet_'+id]=1;if(P.petb)delete P.petb[id];kdPetData(id);log(kdPetTur(id,1)+' artık senin.',p.c);save();kdPetSel=id;summonPet(id).then(()=>{save();renderSysBody()});refreshWins()});
window.__pet=(id='gok',l=1)=>{P.mats['pet_'+id]=1;const d=kdPetData(id);d.lvl=l;P.lvl=Math.max(P.lvl,l);return summonPet(id).then(()=>pet&&[pet.id,pet.lvl,pet.size])};
window.__petExp=x=>{kdPetGain(x);return P.pet&&kdPetData(P.pet)};
window.__petCam=(a=.6,d=3.2,p=.18)=>{if(!pet)return;P.x=pet.x;P.z=pet.z-.01;P.y=gY(P.x,P.z);if(me)me.obj.visible=false;yaw=a;pitch=p;distT=dist=d;pet.face=0;pet.obj.rotation.y=0;pet.go=false};
// Simge çekimi: model ayrı sahnede, saydam zeminde çizilir (yalnızca geliştirme aracı).
window.__simge=async(id,N=384,ang=.62,kind='binek')=>{
 const sc=new THREE.Scene();sc.environment=scene.environment;sc.environmentIntensity=.75;const k=new THREE.DirectionalLight(0xfff0d8,3.2),r=new THREE.DirectionalLight(0x86a8ff,2.2);k.position.set(2,3,3);r.position.set(-3,2,-2.5);sc.add(k,r);let o,an;
 if(kind==='cls'){const g=await clsModel(id),c=makeChar(g,CLASSES[id].h,m=>m.clone());an=playerModelAnim(c,g);an.loop('idle');an.update(.4);o=c.obj;
  const sm=new THREE.ShaderMaterial({side:THREE.FrontSide,vertexShader:'#include <common>\n#include <skinning_pars_vertex>\nvarying vec3 n,v;void main(){#include <beginnormal_vertex>\n#include <skinbase_vertex>\n#include <skinnormal_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\nvec4 m=modelViewMatrix*vec4(transformed,1.);n=normalMatrix*objectNormal;v=-m.xyz;gl_Position=projectionMatrix*m;}'.replaceAll('{#','{\n#'),fragmentShader:'varying vec3 n,v;void main(){float f=1.-clamp(abs(dot(normalize(n),normalize(v))),0.,1.);float l=max(0.,dot(normalize(n),normalize(vec3(-.4,.7,.6))));vec3 c=vec3(.030,.026,.022)+vec3(.075,.062,.048)*l*l+vec3(1.,.84,.58)*pow(f,2.6)*.95;gl_FragColor=vec4(c,1.);}'});o.traverse(m=>{if(m.isMesh)m.material=sm})}
 else{const D=MOUNTS[id],g=await loadChar(D.model),c=makeChar(g,D.h,m=>m.clone());if(D.rig){const mount=kdMountBuild(c,id,D);o=mount.obj;an=mount.an}else{an=new Anim(c);an.loop('idle');an.update(.1);o=c.obj;o.rotation.y=headYaw(o)}}
 sc.add(o);o.updateMatrixWorld(true);const w=new THREE.Group();sc.remove(o);w.add(o);w.rotation.y=ang;sc.add(w);w.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(w,true),c=b.getCenter(new THREE.Vector3()),z=b.getSize(new THREE.Vector3()),cam=new THREE.PerspectiveCamera(24,1,.1,60),R=Math.max(z.x,z.y)*.56;cam.position.set(c.x,c.y+R*.75,c.z+R/Math.tan(.2094)+z.z*.3);cam.lookAt(c);
 const S=N*2,rt=new THREE.WebGLRenderTarget(S,S,{type:THREE.HalfFloatType,samples:4}),old=renderer.getRenderTarget(),cc=renderer.getClearColor(new THREE.Color()),ca=renderer.getClearAlpha(),nd=window.__nodraw,sh=renderer.shadowMap.autoUpdate;window.__nodraw=false;renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(rt);renderer.setClearColor(0,0);renderer.clear();renderer.render(sc,cam);
 const F=new Uint16Array(S*S*4);renderer.readRenderTargetPixels(rt,0,0,S,S,F);renderer.setRenderTarget(old);renderer.setClearColor(cc,ca);window.__nodraw=nd;renderer.shadowMap.autoUpdate=sh;rt.dispose();const cv2=document.createElement('canvas');cv2.width=cv2.height=S;const x=cv2.getContext('2d'),I=x.createImageData(S,S),h=THREE.DataUtils.fromHalfFloat,t=v=>{v=Math.max(0,v);v=v*(1+v/6)/(1+v*.85);return Math.pow(Math.min(1,v*1.25),1/2.2)*255};
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){const q=((S-1-j)*S+i)*4,p=(j*S+i)*4,a=Math.min(1,h(F[q+3]));for(let c=0;c<3;c++)I.data[p+c]=t(a>0?h(F[q+c])/Math.max(a,.02):0);I.data[p+3]=a*255}
 x.putImageData(I,0,0);const d=document.createElement('canvas');d.width=d.height=N;const y=d.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(cv2,0,0,N,N);return d.toDataURL('image/png')};
/* ---- yere bırakma ve silme: çantadaki pet sürüklenip dışarı bırakılır. Bırakılan pet yanındaysa geri çekilir. ---- */
function kdPetBirak(t){
 const id=MATDEF[t.id]?.pet,D=PETS[id];if(!D||dead||!(kdTasiSay(t)>0))return;t.ad=kdPetName(id);const lv=kdPetData(id).lvl,res='<div class="slot big">'+kdMatIcon(t.id)+'</div><p><b>'+esc(t.ad)+'</b> · Sv. '+lv+'</p>';
 const bit=(ok,sil)=>{if(!ok)return;if(!kdPetOwn(id)){if(P.pet===id)summonPet(null);if(sil&&P.petb)delete P.petb[id]}calc();refreshWins();save()};
 const d=kdSor({baslik:'Peti Bırak',sinif:'dar kd-birak',evet:'Yere bırak',hayir:'Vazgeç',html:res+'<p class="kd-kucuk">Yere bıraktığını Z ile geri alabilirsin; sen alırsan seviyesi durur. Başkası alırsa Sv. 1 başlar.</p>',ok:()=>bit(kdTasiDus(t,1))}),sil=document.createElement('button');
 sil.type='button';sil.className='k-btn kd-sil';sil.textContent='Sil';d.querySelector('.kd-sor-alt').insertBefore(sil,d.querySelector('.kd-sor-alt [data-sor=h]'));
 sil.onclick=()=>{kdSorKapat();kdSor({baslik:'Peti Sil',sinif:'dar',evet:'Evet, sil',html:res+'<p class="kd-sor-hata">Pet ve kazandığı seviye kalıcı olarak silinir. Bu işlem geri alınamaz.</p>',ok:()=>bit(kdTasiSil(t,1),true)})}}
