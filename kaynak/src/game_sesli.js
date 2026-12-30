/* =================== SESLİ SOHBET (281) ===================
   Ses, oyuncular arasında doğrudan ve uçtan uca şifreli gider (WebRTC: Opus 48 kHz). Bağlantı kurulumu oda kanalından yürür (kdNet, 'sv' iletisi).
   İki bölüm: kdSvMotor (mikrofon, kapı, bağlantılar; arayüzü bilmez) ve oyun bağlantısı (grup kanalı, özel arama, pencere, ayarlar).
   Mikrofon yalnız sesli bir görüşmedeyken ya da ayarlarda denenirken açıktır; çıkınca kapanır. Hiçbir ses kaydedilmez. */
// Mikrofon kapısı ses iş parçacığında çalışır: oyun kasınca ya da pencere küçülünce konuşma kesilmez.
// 40 ms ileriye bakar, bu yüzden ilk hece yutulmaz; açılıp kapanma yumuşaktır, çıtırtı yapmaz.
const KD_SV_KAPI=`class K extends AudioWorkletProcessor{
 constructor(){super();this.m=-1;this.e=.006;this.g=0;this.h=0;this.b=new Float32Array(8192);this.i=0;this.s=0;this.n=0;this.port.onmessage=e=>{Object.assign(this,e.data);if(this.m<0)this.h=0}}
 process(I,O){const x=I[0]&&I[0][0],o=O[0][0],r=sampleRate,D=Math.round(r*.04),L=o.length;let q=0;if(x)for(let k=0;k<L;k++)q+=x[k]*x[k];q=Math.sqrt(q/L);
  if(this.m===1)this.h=r*.14;else if(this.m===2&&q>this.e)this.h=r*.5;
  const a=this.m===1||this.h>0,v=a?1/(r*.004):1/(r*.03);this.h=Math.max(0,this.h-L);
  for(let k=0;k<L;k++){this.b[this.i&8191]=x?x[k]:0;this.g=a?Math.min(1,this.g+v):Math.max(0,this.g-v);o[k]=this.b[(this.i-D)&8191]*this.g;this.i++}
  this.s=Math.max(this.s,q);if((this.n+=L)>r*.05){this.port.postMessage([this.s,a?1:0]);this.s=0;this.n=0}return true}}
registerProcessor('kd-kapi',K)`;
const KD_SV_HATA={NotAllowedError:'Mikrofon izni verilmedi. Seni duyamazlar ama sen onları duyarsın.',SecurityError:'Mikrofon izni verilmedi. Seni duyamazlar ama sen onları duyarsın.',NotFoundError:'Mikrofon bulunamadı. Takıp yeniden dene.',NotReadableError:'Mikrofon açılamadı. Başka bir program kullanıyor olabilir.',OverconstrainedError:'Seçili mikrofon bulunamadı.'};
// Kayıpta bozulmasın diye Opus kendi yedeğini taşır (FEC + RED); tek kanal, konuşmaya göre.
const kdSvSdp=s=>{const n=/a=rtpmap:(\d+) opus\/48000/i.exec(s)?.[1];if(!n)return s;const p='minptime=10;useinbandfec=1;stereo=0;sprop-stereo=0;maxplaybackrate=48000;maxaveragebitrate=48000',f=new RegExp('a=fmtp:'+n+' [^\\r\\n]*');return f.test(s)?s.replace(f,'a=fmtp:'+n+' '+p):s.replace(new RegExp('(a=rtpmap:'+n+' [^\\r\\n]*)'),'$1\r\na=fmtp:'+n+' '+p)};
/* K: {ben, gonder(id,ileti), ayar(), degisti(), seviye(sv,acik), ice()} — id: ağ kimliği */
function kdSvMotor(K){
 const U=new Map();let ctx=null,hedef=null,kapi=null,kazanc=null,kaynak=null,akis=null,dene=null,mod=-1,say=null,olc=null,kulak=true,acil=null;
 async function kur(){
  if(!ctx){acil=(async()=>{ctx=new AudioContext({latencyHint:'interactive',sampleRate:48000});hedef=ctx.createMediaStreamDestination();hedef.channelCount=1;kazanc=ctx.createGain();const f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=85;kazanc.connect(f);
   const url=URL.createObjectURL(new Blob([KD_SV_KAPI],{type:'text/javascript'}));await ctx.audioWorklet.addModule(url);URL.revokeObjectURL(url);
   kapi=new AudioWorkletNode(ctx,'kd-kapi',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1],channelCount:1,channelCountMode:'explicit'});kapi.port.onmessage=e=>K.seviye(e.data[0],e.data[1]);f.connect(kapi);kapi.connect(hedef);kapiYaz()})()}
  await acil;if(ctx.state!=='running')await ctx.resume().catch(()=>{})}
 function kapiYaz(){const a=K.ayar();kapi?.port.postMessage({m:mod,e:Math.pow(10,a.esik/20)});if(kazanc)kazanc.gain.value=a.mik}
 async function mikAc(){// aynı aygıt açıksa yeniden açmaz
  await kur();const a=K.ayar(),kim=a.giris+'|'+a.gurultu;if(akis&&akis.kd===kim&&akis.getAudioTracks()[0]?.readyState==='live')return '';
  const iste=id=>navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:!!a.gurultu,autoGainControl:true,channelCount:1,...(id?{deviceId:{exact:id}}:{})},video:false});
  try{let s;try{s=await iste(a.giris)}catch(e){if(!a.giris||!['OverconstrainedError','NotFoundError'].includes(e.name))throw e;s=await iste('')}
   mikKapat();akis=s;akis.kd=kim;kaynak=ctx.createMediaStreamSource(s);kaynak.connect(kazanc);s.getAudioTracks()[0].onended=()=>{if(akis===s){mikKapat();K.koptu?.()}};return ''}
  catch(e){return KD_SV_HATA[e?.name]||'Mikrofon açılamadı.'}}
 function mikKapat(){kaynak?.disconnect();kaynak=null;akis?.getTracks().forEach(t=>{t.onended=null;t.stop()});akis=null}
 const bul=id=>U.get(id),tekrar=n=>Math.min(12000,700*2**Math.min(5,n));
 function sok(u){clearTimeout(u.z);u.z=null;if(u.pc){const p=u.pc;u.pc=null;p.ontrack=p.onicecandidate=p.onconnectionstatechange=null;try{p.close()}catch(_){}}u.rx=u.tx=null;u.kon=false}
 function yap(u,n){
  sok(u);u.n=n;u.buz=[];const pc=u.pc=new RTCPeerConnection({iceServers:K.ice(),bundlePolicy:'max-bundle',iceCandidatePoolSize:0});
  pc.onicecandidate=e=>{if(e.candidate&&u.pc===pc)K.gonder(u.id,{k:'buz',n,c:e.candidate.toJSON()})};
  pc.ontrack=e=>{u.rx=e.receiver;try{if('jitterBufferTarget' in e.receiver)e.receiver.jitterBufferTarget=70}catch(_){}const a=u.a??=new Audio();a.autoplay=true;a.srcObject=new MediaStream([e.track]);ses(u);cihaz(u);a.play().catch(()=>addEventListener('pointerdown',()=>a.play().catch(()=>{}),{once:true}))};
  pc.onconnectionstatechange=()=>{if(u.pc!==pc)return;const d=pc.connectionState;
   if(d==='connected'){clearTimeout(u.z);u.z=null;u.dn=0;u.durum='bagli';hiz(u,48000);K.degisti()}
   else if(d==='disconnected'){clearTimeout(u.z);u.z=setTimeout(()=>{if(u.pc===pc&&pc.connectionState!=='connected')yeni(u)},3000)}
   else if(d==='failed')yeni(u)};
  // Kurulum hiç sonuçlanmazsa da baştan denenir.
  u.z=setTimeout(()=>{if(u.pc===pc&&pc.connectionState!=='connected')yeni(u)},14000);return pc}
 function yeni(u){if(U.get(u.id)!==u)return;u.dn++;u.durum=u.dn>3?'yok':'kopuk';sok(u);K.degisti();u.z=setTimeout(()=>{if(U.get(u.id)!==u)return;if(K.ben<u.id)teklif(u);else{K.gonder(u.id,{k:'yeniden'});u.z=setTimeout(()=>{if(!u.pc)yeni(u)},9000)}},tekrar(u.dn-1))}
 const kodek=t=>{try{const c=RTCRtpReceiver.getCapabilities('audio').codecs,o=c.filter(q=>/opus/i.test(q.mimeType)),r=c.filter(q=>/\/red$/i.test(q.mimeType));if(o.length)t.setCodecPreferences([...o,...r,...c.filter(q=>/telephone-event|\/CN$/i.test(q.mimeType))]);if(o.length&&r.length)t.setCodecPreferences([...r,...o])}catch(_){}};
 async function teklif(u){const n=Math.random().toString(36).slice(2,10),pc=yap(u,n);try{
   const t=pc.addTransceiver(hedef.stream.getAudioTracks()[0],{direction:'sendrecv',streams:[hedef.stream]});u.tx=t.sender;kodek(t);const o=await pc.createOffer();o.sdp=kdSvSdp(o.sdp);await pc.setLocalDescription(o);if(u.pc===pc)K.gonder(u.id,{k:'sdp',n,d:{type:'offer',sdp:o.sdp}})}catch(e){console.warn('Ses teklifi',e);yeni(u)}}
 async function mesaj(id,m){const u=U.get(id);if(!u)return;try{
   if(m.k==='yeniden'){if(K.ben<id&&(!u.pc||u.pc.connectionState!=='connected'||performance.now()-(u.tz||0)>4000)){u.tz=performance.now();teklif(u)}return}
   if(m.k==='sdp'&&m.d?.type==='offer'){if(K.ben<id||u.n===m.n)return;const pc=yap(u,m.n);await pc.setRemoteDescription(m.d);const t=pc.getTransceivers()[0];t.direction='sendrecv';u.tx=t.sender;await t.sender.replaceTrack(hedef.stream.getAudioTracks()[0]);kodek(t);const c=await pc.createAnswer();c.sdp=kdSvSdp(c.sdp);await pc.setLocalDescription(c);if(u.pc!==pc)return;K.gonder(id,{k:'sdp',n:m.n,d:{type:'answer',sdp:c.sdp}})}
   else if(m.k==='sdp'&&m.d?.type==='answer'){if(m.n!==u.n||u.pc?.signalingState!=='have-local-offer')return;await u.pc.setRemoteDescription(m.d)}
   else if(m.k==='buz'){if(m.n!==u.n){(u.on??=[]).push(m);if(u.on.length>40)u.on.shift();return}if(!u.pc?.remoteDescription){u.buz.push(m.c);return}await u.pc.addIceCandidate(m.c).catch(()=>{});return}
   if(u.pc?.remoteDescription){const L=[...u.buz,...(u.on||[]).filter(q=>q.n===u.n).map(q=>q.c)];u.buz=[];u.on=[];for(const c of L)await u.pc.addIceCandidate(c).catch(()=>{})}}catch(e){console.warn('Ses bağlantısı',e?.message)}}
 function hiz(u,b){const s=u.tx;if(!s||u.hz===b)return;try{const p=s.getParameters();if(!p.encodings?.length)return;p.encodings[0].maxBitrate=b;p.encodings[0].priority='high';p.encodings[0].networkPriority='high';u.hz=b;s.setParameters(p).catch(()=>{})}catch(_){}}
 function ses(u){if(u.a)u.a.volume=kulak?Math.max(0,Math.min(1,K.ayar().ses*(K.ayar().kisi?.[u.ad]??1))):0}
 function cihaz(u){const c=K.ayar().cikis||'';if(u.a?.setSinkId&&(u.a.sinkId||'')!==c)u.a.setSinkId(c).catch(()=>{})}
 // Kim konuşuyor: gelen paketlerin ses düzeyi
 function dinle(){let d=false;const t=performance.now();for(const u of U.values()){const s=u.rx?.getSynchronizationSources?.()[0],sv=s&&u.durum==='bagli'&&t+performance.timeOrigin-s.timestamp<400?s.audioLevel||0:0;if(sv>.006)u.sk=t;const k=t-(u.sk??-1e9)<260;if(k!==u.kon){u.kon=k;d=true}}if(d)K.degisti(true)}
 async function olcum(){for(const u of U.values()){const pc=u.pc;if(!pc||u.durum!=='bagli')continue;try{let gk=0,ms=0;(await pc.getStats()).forEach(r=>{
    if(r.type==='candidate-pair'&&r.nominated&&r.state==='succeeded')ms=Math.round((r.currentRoundTripTime||0)*1000);
    if(r.type==='inbound-rtp'){const a=r.packetsReceived||0,l=r.packetsLost||0,da=a-(u.pa||0),dl=l-(u.pl||0);u.pa=a;u.pl=l;if(da+dl>20)u.kayip=Math.max(0,dl/(da+dl));u.gizli=(r.concealedSamples||0)/Math.max(1,r.totalSamplesReceived||1);u.top=r.totalSamplesReceived||0;u.jb=r.jitterBufferEmittedCount?1000*r.jitterBufferDelay/r.jitterBufferEmittedCount:0}
    if(r.type==='remote-inbound-rtp')gk=r.fractionLost||0});u.ms=ms;
   // Karşı taraf kayıp yaşıyorsa hız düşer, hat düzelince geri çıkar.
   if(gk>.15){u.iyi=0;hiz(u,28000)}else if(++u.iyi>5)hiz(u,U.size>4?32000:48000)}catch(_){}}K.degisti()}
 return {U,bul,kur,mikAc,mikKapat,mesaj,get mikVar(){return !!akis},get ctx(){return ctx},
  mod(v){if(v!==mod){mod=v;kapiYaz()}},ayarla(){kapiYaz();for(const u of U.values()){ses(u);cihaz(u)}},kulak(v){kulak=v;for(const u of U.values())ses(u)},
  ekle(id,ad){let u=U.get(id);if(u){u.ad=ad;return u}u={id,ad,durum:'kuruluyor',dn:0,iyi:0,ms:0,kayip:0,kon:false,n:'',buz:[]};U.set(id,u);say??=setInterval(dinle,90);olc??=setInterval(olcum,2000);
   if(K.ben<id)teklif(u);else u.z=setTimeout(()=>{if(!u.pc)yeni(u)},7000);K.degisti();return u},
  cikar(id){const u=U.get(id);if(!u)return;U.delete(id);sok(u);if(u.a){u.a.srcObject=null;u.a=null}if(!U.size){clearInterval(say);clearInterval(olc);say=olc=null}K.degisti()},
  async dene(ac){if(ac){const h=await mikAc();if(h)return h;if(!dene){dene=ctx.createDelay(1);dene.delayTime.value=.35;kapi.connect(dene);dene.connect(ctx.destination)}}else if(dene){kapi.disconnect(dene);dene.disconnect();dene=null}return ''},
  bitir(){for(const id of [...U.keys()])this.cikar(id);if(dene)this.dene(false);mikKapat();mod=-1;kapiYaz();ctx?.suspend().catch(()=>{})}}}
/* ======== OYUN BAĞLANTISI ======== */
const KD_SV_VARS={mod:'bas',tus:'KeyV',esik:-46,mik:1,ses:1,giris:'',cikis:'',gurultu:true,kis:35,kisi:{}};
const kdSvAyar=(()=>{let o={};try{o=JSON.parse(localStorage.getItem('kd_sesli')||'{}')||{}}catch(_){}const a={...KD_SV_VARS,...o};if(!['bas','alg','acik'].includes(a.mod))a.mod='bas';for(const [k,lo,hi] of [['esik',-70,-20],['mik',.2,3],['ses',0,1],['kis',0,90]])a[k]=Number.isFinite(+a[k])?Math.max(lo,Math.min(hi,+a[k])):KD_SV_VARS[k];if(!a.kisi||typeof a.kisi!=='object')a.kisi={};return a})();
const kdSvYaz=()=>{try{localStorage.setItem('kd_sesli',JSON.stringify(kdSvAyar))}catch(_){}};
// oda: null | {tip:'grup'|'ara', karsi, ad, bas}; grup: gruptaki sesli kişiler (ben katılmasam da); cal: gelen çağrı; ara: giden çağrı
const kdSv={oda:null,mik:true,kulak:true,bas:false,hata:'',grup:new Map(),cal:null,ara:null,dur:new Map(),sv:0,acik:0,sessiz:new Map()};
const kdSvM=kdSvMotor({ben:kdNet.id,ayar:()=>kdSvAyar,gonder:(id,m)=>kdNet.send(id,{t:'sv',...m}),degisti:az=>{kdSvKis();az?kdSvKonus():kdSvCiz()},
 seviye(s,a){kdSv.sv=Math.max(s,kdSv.sv*.8);if(a!==kdSv.acik){kdSv.acik=a;kdSvKonus()}},ice:()=>kdSvIce||KD_ICE,koptu(){kdSv.hata='Mikrofonun bağlantısı kesildi.';kdSvCiz()}});
let kdSvIce=null;// oda ayarında aktarıcı (TURN) verilmişse o da kullanılır
const kdSvPeer=n=>kdNet.peers.get(n),kdSvAd=n=>String(kdSvPeer(n)?.name||'Oyuncu'),kdSvOda=n=>kdIdOf({id:n});
const kdSvGrupta=n=>!!kdParty?.members.some(m=>kdNetOf(m.id)===n),kdSvGrupAg=()=>(kdParty?.members||[]).filter(m=>m.id!==kdRoomUI?.me()).map(m=>kdNetOf(m.id)).filter(Boolean);
function kdSvKapi(){const a=kdSvAyar.mod;kdSvM.mod(!kdSv.oda&&!kdSv.dene||!kdSv.mik||!kdSv.kulak?-1:kdSv.dene&&!kdSv.oda?(a==='alg'?2:1):a==='bas'?(kdSv.bas?1:0):a==='alg'?2:1);kdSvKonus()}
const kdSvDurum=(k={})=>({k:'var',o:kdSv.oda?.tip,m:kdSv.mik&&kdSv.kulak&&kdSvM.mikVar?0:1,d:kdSv.kulak?0:1,...k});
function kdSvYay(k){const o=kdSv.oda;if(!o)return;const L=o.tip==='grup'?new Set([...kdSvGrupAg(),...kdSvM.U.keys()]):[o.karsi];for(const n of L)kdNet.send(n,{t:'sv',...kdSvDurum(k)})}
/* ---- görüşmeye giriş ve çıkış ---- */
async function kdSvGir(tip,karsi='',cal=false){
 if(kdSv.oda)kdSvCik(true);const o=kdSv.oda={tip,karsi,ad:tip==='grup'?'Grup sesi':kdSvAd(karsi),bas:Date.now(),hazir:false};kdSv.mik=kdSv.kulak=true;kdSv.hata='';kdSv.dur.clear();kdSvM.kulak(true);kdSvCiz();
 kdSvIce??=(await kdNet.config().catch(()=>null))?.ice||null;let h;try{h=await kdSvM.mikAc()}catch(_){h='Ses sistemi açılamadı.'}
 if(kdSv.oda!==o){if(!kdSv.oda)kdSvM.bitir();return}
 kdSv.hata=h;o.hazir=true;kdSvKapi();kdSvTin(1);
 if(tip==='ara')kdSvM.ekle(karsi,kdSvAd(karsi));else for(const n of kdSv.grup.keys())if(kdSvGrupta(n))kdSvM.ekle(n,kdSvAd(n));
 kdSvYay({i:1,...(cal?{cal:1}:{})});for(const [n,m] of o.bek||[])if(tip==='ara'?n===karsi:kdSvGrupta(n)){if(!kdSvM.bul(n))kdSvM.ekle(n,kdSvAd(n));kdSvM.mesaj(n,m)}o.bek=null;kdSvCiz()}// mikrofon izni beklenirken gelen kurulum iletileri kaybolmaz
function kdSvCik(sus){const o=kdSv.oda;if(!o)return;kdSvYay({k:'yok'});kdSv.oda=null;kdSv.bas=false;kdSv.dur.clear();kdSvM.bitir();kdSv.dene=false;kdSvKis();if(!sus)kdSvTin(0);kdSvCiz()}
function kdSvGrup(){if(!kdParty)return log('Sesli grup için önce bir gruba katıl.','#ffbd84');if(kdSv.oda?.tip==='grup')return kdSvCik();if(!kdNet.live)return log('Oda bağlantısı yok. Sesli sohbet için oyunu KorDiyar.exe ile aç.','#ffbd84');kdSvKartKapat();const ilk=!kdSv.grup.size;kdSvGir('grup','',ilk)}
/* ---- özel arama ---- */
function kdSvAra(id){
 const n=kdNetOf(id);if(!n||!kdNet.live)return log('Oyuncuya şu an ulaşılamıyor.','#ffbd84');if(kdRoomUI?.info(id)?.muted)return log('Önce oyuncunun engelini kaldır.','#ffbd84');
 if(kdSv.oda?.tip==='ara'&&kdSv.oda.karsi===n)return;if(kdSv.ara)return log('Zaten birini arıyorsun.','#ffbd84');if(kdSv.oda?.tip==='ara')return log('Önce açık görüşmeyi bitir.','#ffbd84');
 if(kdSv.cal?.tip==='ara'&&kdSv.cal.karsi===n)return kdSvCevap(true);
 const a=kdSv.ara={karsi:n,no:crypto.randomUUID().slice(0,8),ad:kdSvAd(n),bas:Date.now()},iste=()=>kdNet.send(n,{t:'sv',k:'ara',a:a.no});iste();
 a.iv=setInterval(()=>{if(kdSv.ara!==a)return clearInterval(a.iv);const t=Date.now()-a.bas;if(t>30000||!kdSvPeer(n)){kdNet.send(n,{t:'sv',k:'iptal',a:a.no});kdSvAraBit(a.ad+(kdSvPeer(n)?' cevap vermedi.':' oyundan ayrıldı.'));return}iste();if(kdSvPeer(n).build!==GAME_BUILD&&t>5000&&!a.eski){a.eski=1;log(a.ad+' oyunun eski sürümünde olabilir; güncelleyince arayabilirsin.','#ffbd84')}kdSvZil(0)},2600);kdSvZil(0);kdSvCiz()}
function kdSvAraBit(m){const a=kdSv.ara;if(!a)return;clearInterval(a.iv);kdSv.ara=null;if(m){log(m,'#ffbd84');kdSvTin(0)}kdSvCiz()}
function kdSvVazgec(){const a=kdSv.ara;if(!a)return;kdNet.send(a.karsi,{t:'sv',k:'iptal',a:a.no});kdSvAraBit('')}
/* ---- gelen çağrı kartı ---- */
function kdSvKartKapat(){const c=kdSv.cal;if(!c)return;clearInterval(c.iv);c.w?.remove();kdSv.cal=null}
function kdSvKart(tip,n,no){
 kdSvKartKapat();const c=kdSv.cal={tip,karsi:n,no,at:Date.now(),son:Date.now()},w=c.w=kdEl('div','kd-kart kd-svc');w.id='kd-svcal';w.setAttribute('role','alertdialog');w.setAttribute('aria-label','Gelen sesli çağrı');
 const d=kdEl('div'),i=kdEl('i','kd-svi zil'),p=kdEl('p');i.innerHTML=KD_SV_IK.tel;p.append(kdEl('b','',kdSvAd(n)),document.createTextNode(tip==='grup'?' grupta sesli sohbet başlattı':' seni sesli arıyor'));d.append(i,p);
 for(const [cap,ok] of [[tip==='grup'?'Katıl':'Aç',1],[tip==='grup'?'Şimdi değil':'Reddet',0]]){const q=kdEl('button','k-btn '+(ok?'ac':'ret'),cap);q.type='button';q.onclick=()=>kdSvCevap(!!ok);d.append(q)}w.append(d);document.body.append(w);
 kdSvZil(1);c.iv=setInterval(()=>{if(kdSv.cal!==c)return clearInterval(c.iv);const t=Date.now();if(t-c.at>(tip==='grup'?20000:33000)||tip==='ara'&&t-c.son>9000||!kdSvPeer(n)){if(tip==='ara')log('Cevapsız çağrı: '+kdSvAd(n),'#ffbd84');kdSvKartKapat();return}kdSvZil(1)},2600)}
function kdSvCevap(ok){const c=kdSv.cal;if(!c)return;kdSvKartKapat();
 if(c.tip==='grup'){if(ok)kdSvGrup();return}
 if(!ok){kdNet.send(c.karsi,{t:'sv',k:'ret',a:c.no});kdSv.sessiz.set(c.karsi,Date.now()+15000);return}
 kdSvVazgec();kdNet.send(c.karsi,{t:'sv',k:'kabul',a:c.no});kdSvGir('ara',c.karsi)}
/* ---- oda iletileri ---- */
kdNet.on.sv=(m,p)=>{
 const n=p.id,o=kdSv.oda,engel=kdRoomUI?.info(kdSvOda(n))?.muted;if(!started||typeof m.k!=='string')return;
 if(m.k==='sdp'||m.k==='buz'||m.k==='yeniden'){if(o&&!o.hazir&&!engel){if((o.bek??=[]).length<80)o.bek.push([n,m]);return}if(o?.hazir&&!engel&&(kdSvM.bul(n)||o.tip==='grup'&&kdSvGrupta(n))){if(!kdSvM.bul(n))kdSvM.ekle(n,kdSvAd(n));kdSvM.mesaj(n,m)}return}
 if(engel)return;
 if(m.k==='var'){const d={m:m.m?1:0,d:m.d?1:0,at:Date.now()};
  if(m.o==='grup'){if(!kdSvGrupta(n)&&!(o?.tip==='grup'&&kdSvM.bul(n)))return;const yeni=!kdSv.grup.has(n);kdSv.grup.set(n,d);
   if(o?.tip==='grup'&&o.hazir){if(!kdSvM.bul(n)){kdSvM.ekle(n,kdSvAd(n));kdSvTin(1)}if(m.i)kdNet.send(n,{t:'sv',...kdSvDurum()})}
   else if(m.cal&&yeni&&!o&&!kdSv.cal&&!kdSv.ara)kdSvKart('grup',n,'');else if(yeni&&!o)log(kdSvAd(n)+' grubun sesli sohbetine katıldı.','#95eddc')}
  else if(m.o==='ara'&&o?.tip==='ara'&&o.karsi===n)kdSv.dur.set(n,d);
  kdSvCiz();return}
 if(m.k==='yok'){const vardi=kdSv.grup.delete(n);kdSv.dur.delete(n);if(o?.tip==='ara'&&o.karsi===n){log(kdSvAd(n)+' ile görüşme bitti · '+kdSvSure(o),'#ffd27a');kdSvCik()}else if(m.o==='grup'||!m.o||vardi){if(kdSvM.bul(n)&&o?.tip==='grup'){kdSvM.cikar(n);kdSvTin(0)}}if(kdSv.cal?.tip==='grup'&&!kdSv.grup.size)kdSvKartKapat();kdSvCiz();return}
 if(typeof m.a!=='string'||m.a.length>12)return;
 if(m.k==='ara'){if(kdSv.cal?.karsi===n&&kdSv.cal.no===m.a){kdSv.cal.son=Date.now();return}if((kdSv.sessiz.get(n)||0)>Date.now())return;
  if(kdSv.ara?.karsi===n){kdSvAraBit('');kdNet.send(n,{t:'sv',k:'kabul',a:m.a});kdSvGir('ara',n);return}// ikisi birbirini aynı anda aradı
  if(o?.tip==='ara'&&o.karsi===n){kdNet.send(n,{t:'sv',k:'kabul',a:m.a});return}
  if(o?.tip==='ara'||kdSv.ara||kdSv.cal?.tip==='ara'){kdNet.send(n,{t:'sv',k:'mesgul',a:m.a});kdSv.sessiz.set(n,Date.now()+6000);log(kdSvAd(n)+' seni aradı, başka bir görüşmedeydin.','#ffbd84');return}
  kdSvKart('ara',n,m.a);return}
 if(m.k==='iptal'){if(kdSv.cal?.karsi===n&&kdSv.cal.no===m.a){kdSvKartKapat();log('Cevapsız çağrı: '+kdSvAd(n),'#ffbd84')}return}
 const a=kdSv.ara;if(!a||a.karsi!==n||a.no!==m.a)return;
 if(m.k==='kabul'){kdSvAraBit('');kdSvGir('ara',n)}else if(m.k==='ret')kdSvAraBit(a.ad+' çağrıyı reddetti.');else if(m.k==='mesgul')kdSvAraBit(a.ad+' şu an başka bir görüşmede.')};
{const o=kdNet.on.leave;kdNet.on.leave=p=>{o?.(p);const n=p.id;kdSv.grup.delete(n);if(kdSv.oda?.tip==='ara'&&kdSv.oda.karsi===n){log('Görüşme bitti: '+p.name+' oyundan ayrıldı.','#ffd27a');kdSvCik()}else kdSvM.cikar(n);kdSvCiz()}}
// Beş saniyede bir varlık duyurusu; sesi kesilenler listeden düşer.
let kdSvT=0,kdSvSon='';
function kdSvTik(){
 const t=Date.now(),o=kdSv.oda;if(t-kdSvT>5000){kdSvT=t;if(o?.hazir)kdSvYay();for(const [n,d] of kdSv.grup)if(t-d.at>17000&&kdSvM.bul(n)?.durum!=='bagli'){kdSv.grup.delete(n);if(o?.tip==='grup')kdSvM.cikar(n);kdSvCiz()}}
 const s=$('#kd-ses time');if(s&&o)s.textContent=kdSvSure(o);kdSvSohbet();kdSvIsim()}
setInterval(()=>{if(started)kdSvTik()},1000);
const kdSvSure=o=>{const s=Math.max(0,Math.floor((Date.now()-o.bas)/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
/* ---- grup değişince ---- */
{const o=kdPartyState;kdPartyState=function(p,me,state){const once=new Set(kdSvGrupAg()),ev=kdNet.live?kdNet.host():'',tasindi=ev!==kdSvSon;if(p)kdSvSon=ev;const r=o.apply(this,arguments);
 if(p){for(const n of kdSv.grup.keys())if(!kdSvGrupta(n)&&once.has(n)){kdSv.grup.delete(n);if(kdSv.oda?.tip==='grup')kdSvM.cikar(n)}
  if(kdSv.oda?.tip==='grup'&&kdSv.oda.hazir)for(const n of kdSvGrupAg())if(!once.has(n))kdNet.send(n,{t:'sv',...kdSvDurum({i:1})})}
 else if(!tasindi){kdSv.grup.clear();if(kdSv.cal?.tip==='grup')kdSvKartKapat();if(kdSv.oda?.tip==='grup')kdSvCik()}// oda başka oyuncuya geçtiyse konuşma sürer
 kdSvGrupCiz();return r}}
/* ---- tuş: bas konuş ---- */
const KD_SV_DOLU=new Set(['KeyW','KeyA','KeyS','KeyD','KeyR','KeyQ','KeyE','KeyT','KeyJ','KeyG','KeyZ','KeyL','KeyP','KeyO','KeyI','KeyC','KeyU','KeyH','KeyN','KeyM','Space','Tab','Enter','Escape','F5','F9','F10','F11','F12','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ControlLeft','ShiftLeft','AltLeft','MetaLeft','MetaRight',...'12345678'.split('').map(n=>'Digit'+n)]);
const kdSvTusAd=c=>/^Key/.test(c)?c.slice(3):/^Digit/.test(c)?c.slice(5):({Fare3:'Fare yan 1',Fare4:'Fare yan 2',Fare1:'Fare tekerleği',CapsLock:'Caps Lock',Backquote:'Esc altı (")',ControlRight:'Sağ Ctrl',ShiftRight:'Sağ Shift',AltRight:'AltGr',IntlBackslash:'< >'})[c]||c.replace(/^Numpad/,'Num ');
let kdSvTusBek=false;
function kdSvTusSec(c){kdSvTusBek=false;if(c!=='Escape'){if(KD_SV_DOLU.has(c))log(kdSvTusAd(c)+' tuşu oyunda kullanılıyor, başka bir tuş seç.','#ffbd84');else{kdSvAyar.tus=c;kdSvYaz()}}kdAyCiz();kdSvCiz()}
const kdSvBas=v=>{if(kdSv.bas===v)return;kdSv.bas=v;if(kdSv.oda&&kdSvAyar.mod==='bas')kdSvKapi()};
addEventListener('keydown',e=>{if(kdSvTusBek){e.preventDefault();e.stopImmediatePropagation();kdSvTusSec(e.code);return}if(e.code===kdSvAyar.tus&&kdSv.oda&&kdSvAyar.mod==='bas'&&!typing(e)){if(!/^(Shift|Control)/.test(e.code))e.preventDefault();kdSvBas(true)}},true);
addEventListener('keyup',e=>{if(e.code===kdSvAyar.tus)kdSvBas(false)},true);addEventListener('blur',()=>kdSvBas(false));
addEventListener('mousedown',e=>{const c='Fare'+e.button;if(e.button===0||e.button===2)return;if(kdSvTusBek){e.preventDefault();e.stopImmediatePropagation();kdSvTusSec(c);return}if(c===kdSvAyar.tus&&kdSv.oda){e.preventDefault();kdSvBas(true)}},true);
addEventListener('mouseup',e=>{if('Fare'+e.button===kdSvAyar.tus){e.preventDefault();kdSvBas(false)}},true);
/* ---- konuşma sırasında oyun sesi kısılır: oyunun bütün sesleri tek bir kazançtan geçer ---- */
let kdSvKisN=null;{const o=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...r){if(d&&AC&&d===AC.destination&&this!==kdSvKisN){if(!kdSvKisN||kdSvKisN.context!==AC){kdSvKisN=AC.createGain();o.call(kdSvKisN,AC.destination)}d=kdSvKisN}return o.call(this,d,...r)}}
let kdSvKisZ=0,kdSvKisV=1;function kdSvKis(){let k=false;for(const u of kdSvM.U.values())if(u.kon)k=true;const t=performance.now();if(k)kdSvKisZ=t;const v=kdSv.oda&&(k||t-kdSvKisZ<900)?1-kdSvAyar.kis/100:1;if(v<1&&!k)setTimeout(kdSvKis,950);if(v===kdSvKisV||!kdSvKisN)return;kdSvKisV=v;kdSvKisN.gain.setTargetAtTime(v,AC.currentTime,v<1?.06:.35)}
/* ---- uyarı sesleri ---- */
const kdSvTin=v=>{(v?[[587,0],[880,.09]]:[[587,0],[392,.09]]).forEach(([f,d])=>tone(f,.16,'sine',.05*(VOL.master??1),d))},kdSvZil=v=>{(v?[[784,0],[988,.14],[784,.42],[988,.56]]:[[440,0],[440,.32]]).forEach(([f,d])=>tone(f,v?.2:.26,'sine',(v?.07:.03)*(VOL.master??1),d))};
/* ---- simgeler ---- */
const kdSvSvg=h=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+h+'</svg>';
const KD_SV_IK={mik:kdSvSvg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11a6.500 6.500 0 0013 0M12 17.500V21M8.500 21h7"/>'),mikK:kdSvSvg('<path d="M15 9.500V6a3 3 0 00-5.800-1M9 9v2a3 3 0 004.600 2.500M5.500 11a6.500 6.500 0 0010 5.500M18.500 11c0 1-.2 1.900-.6 2.700M12 17.500V21M8.500 21h7M4 3l16 18"/>'),
 kul:kdSvSvg('<path d="M4 15v-3a8 8 0 0116 0v3"/><rect x="3" y="14" width="4.500" height="7" rx="1.500"/><rect x="16.500" y="14" width="4.500" height="7" rx="1.500"/>'),kulK:kdSvSvg('<path d="M4 15v-3a8 8 0 012-5.300M9 4.600A8 8 0 0120 12v3M3 14h4.500v7H4.500A1.500 1.500 0 013 19.500zM16.500 14.500V21h3M3 3l18 18"/>'),
 tel:kdSvSvg('<path d="M6.500 3.500l3 .8 1 4-2.200 1.700a12 12 0 005.700 5.700l1.700-2.200 4 1 .8 3c-.2 1.700-1.500 3-3.300 3C10 20.500 3.500 14 3.500 6.800c0-1.800 1.300-3.100 3-3.300z"/>'),kap:kdSvSvg('<path d="M3 14.500c0-6 18-6 18 0v1.700c0 .8-.7 1.300-1.500 1.200l-3-.6c-.6-.1-1-.6-1-1.200v-1.800c-2.300-.7-4.700-.7-7 0v1.800c0 .6-.4 1.100-1 1.200l-3 .6C3.700 17.500 3 17 3 16.200z"/>'),
 ayar:kdSvSvg('<circle cx="12" cy="12" r="3"/><path d="M12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M5.600 18.400l1.800-1.800M16.600 7.400l1.800-1.800"/>')};
/* ---- görüşme paneli ---- */
const kdSvKutu=kdEl('section');kdSvKutu.id='kd-ses';kdSvKutu.hidden=true;kdSvKutu.setAttribute('aria-label','Sesli sohbet');$('#hud').append(kdSvKutu);
let kdSvAcSat='';
const kdSvHal=n=>{const u=kdSvM.bul(n);return !u||u.durum==='kuruluyor'?'Bağlanıyor…':u.durum==='kopuk'?'Yeniden bağlanıyor…':u.durum==='yok'?'Doğrudan bağlantı kurulamıyor':u.kayip>.08?'Hat zayıf · '+u.ms+' ms':u.ms+' ms'};
function kdSvCiz(){
 kdSvGrupCiz();const o=kdSv.oda,a=kdSv.ara,K=kdSvKutu;K.hidden=!o&&!a;if(K.hidden){K.dataset.h='';K.innerHTML='';return}
 let h='';const dg=(k,ik,ad,sinif='',bas)=>'<button type="button" data-sv="'+k+'" class="'+sinif+'" title="'+ad+'" aria-label="'+ad+'"'+(bas===undefined?'':' aria-pressed="'+bas+'"')+'>'+KD_SV_IK[ik]+'</button>';
 if(!o)h='<header><i class="kd-svi">'+KD_SV_IK.tel+'</i><b>'+esc(a.ad)+'</b><span>Aranıyor…</span></header><footer>'+dg('vazgec','kap','Aramayı iptal et','kir')+'</footer>';
 else{const L=o.tip==='ara'?[o.karsi]:[...new Set([...kdSvM.U.keys(),...kdSv.grup.keys()])];
  h='<header><i class="kd-svi">'+KD_SV_IK.tel+'</i><b>'+esc(o.tip==='grup'?'Grup sesi':'Sesli görüşme')+'</b><time>'+kdSvSure(o)+'</time></header><div class="kd-svl"><div class="kd-svs ben'+(kdSv.mik&&kdSv.kulak&&kdSvM.mikVar?'':' kis')+'" data-n="ben"><i class="kd-svi">'+KD_SV_IK[kdSv.mik&&kdSv.kulak&&kdSvM.mikVar?'mik':'mikK']+'</i><b>'+esc(P?.name||'Sen')+'</b><small>'+(!o.hazir?'Hazırlanıyor…':!kdSv.kulak?'Ses kapalı':!kdSvM.mikVar?'Mikrofon yok':!kdSv.mik?'Mikrofon kapalı':kdSvAyar.mod==='bas'?kdSvTusAd(kdSvAyar.tus)+' ile konuş':'Mikrofon açık')+'</small></div>'+
   L.map(n=>{const d=(o.tip==='ara'?kdSv.dur:kdSv.grup).get(n)||{},ad=kdSvAd(n),v=kdSvAyar.kisi[ad]??1;return '<div class="kd-svs'+(d.m?' kis':'')+(kdSvM.bul(n)?.durum==='yok'?' hata':'')+'" data-n="'+n+'"><button type="button" class="kd-svk" data-svn="'+n+'" aria-expanded="'+(kdSvAcSat===n)+'" title="Ses düzeyini ayarla"><i class="kd-svi">'+KD_SV_IK[d.d?'kulK':d.m?'mikK':'mik']+'</i><b>'+esc(ad)+'</b><small>'+kdSvHal(n)+'</small></button>'+(kdSvAcSat===n?'<label class="k-rng"><span>Ses</span><input type="range" min="0" max="1" step=".05" value="'+v+'" data-svk="'+esc(ad)+'"><b>'+Math.round(v*100)+'</b></label>':'')+'</div>'}).join('')+(o.tip==='grup'&&!L.length?'<p>Diğer üyelere haber verildi, katılmaları bekleniyor.</p>':'')+'</div>'+
   (kdSv.hata?'<p class="hata">'+esc(kdSv.hata)+(kdSvM.mikVar?'':' <button type="button" data-sv="mikdene">Yeniden dene</button>')+'</p>':'')+
   '<footer>'+dg('mik',kdSv.mik&&kdSv.kulak?'mik':'mikK',kdSv.mik?'Mikrofonu kapat':'Mikrofonu aç',kdSv.mik&&kdSv.kulak?'':'kapali',kdSv.mik)+dg('kul',kdSv.kulak?'kul':'kulK',kdSv.kulak?'Gelen sesi kapat':'Gelen sesi aç',kdSv.kulak?'':'kapali',kdSv.kulak)+dg('ayar','ayar','Sesli sohbet ayarları')+dg('cik','kap',o.tip==='grup'?'Sesli sohbetten ayrıl':'Görüşmeyi bitir','kir')+'</footer>'}
 if(K.dataset.h===h.replace(/<time>.*?<\/time>/,''))return;if(K.contains(document.activeElement)&&document.activeElement.type==='range')return;K.dataset.h=h.replace(/<time>.*?<\/time>/,'');const f=document.activeElement?.dataset?.sv;K.innerHTML=h;if(f)K.querySelector('[data-sv="'+f+'"]')?.focus();kdSvKonus()}
// Konuşma ışıkları saniyede 10 kez değişebilir; yalnız sınıf değişir, panel yeniden çizilmez.
function kdSvKonus(){const ben=!!kdSv.oda&&kdSv.acik===1&&kdSvM.mikVar&&kdSv.mik&&kdSv.kulak;for(const e of kdSvKutu.querySelectorAll('.kd-svs'))e.classList.toggle('kon',e.dataset.n==='ben'?ben:!!kdSvM.bul(e.dataset.n)?.kon);
 for(const r of kdPartyBox.querySelectorAll('.kd-uye[data-id]')){const n=kdNetOf(r.dataset.id);r.classList.toggle('kon',r.dataset.id===kdRoomUI?.me()?ben:!!kdSvM.bul(n)?.kon)}kdSvIsim()}
// Baş üstü isimde konuşan işareti
function kdSvIsim(){for(const [id,a] of kdPeers){if(!a.label)continue;const k=!!kdSvM.bul(kdNetOf(id))?.kon;if(a.label.classList.contains('kd-svkon')!==k)a.label.classList.toggle('kd-svkon',k)}}
kdSvKutu.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.sv;
 if(b.dataset.svn){kdSvAcSat=kdSvAcSat===b.dataset.svn?'':b.dataset.svn;kdSvCiz()}
 else if(k==='mik'){if(!kdSv.kulak){kdSv.kulak=true;kdSvM.kulak(true);kdSv.mik=true}else kdSv.mik=!kdSv.mik;kdSvSonra()}
 else if(k==='kul'){kdSv.kulak=!kdSv.kulak;kdSvM.kulak(kdSv.kulak);kdSvSonra()}
 else if(k==='ayar')kdAyAc('konus');else if(k==='cik')kdSvCik();else if(k==='vazgec')kdSvVazgec();
 else if(k==='mikdene')kdSvM.mikAc().then(h=>{kdSv.hata=h;kdSvSonra()});if(k)b.blur()});
function kdSvSonra(){kdSvTin(kdSv.mik&&kdSv.kulak?1:0);kdSvKapi();kdSvYay();kdSvCiz()}
kdSvKutu.addEventListener('input',e=>{const k=e.target.dataset.svk;if(k===undefined)return;kdSvAyar.kisi[k]=+e.target.value;const L=Object.keys(kdSvAyar.kisi);if(L.length>60)delete kdSvAyar.kisi[L[0]];e.target.parentNode.querySelector('b').textContent=Math.round(e.target.value*100);kdSvYaz();kdSvM.ayarla()});
/* ---- grup paneli: üyelerin ses durumu ve katıl düğmesi ---- */
function kdSvGrupCiz(){if(!kdParty||kdPartyBox.hidden)return;const ic=kdSv.oda?.tip==='grup',S=new Set(kdSv.grup.keys());
 for(const r of kdPartyBox.querySelectorAll('.kd-uye[data-id]')){const ben=r.dataset.id===kdRoomUI?.me(),n=kdNetOf(r.dataset.id),v=ben?ic:S.has(n),k=ben?!(kdSv.mik&&kdSv.kulak&&kdSvM.mikVar):!!kdSv.grup.get(n)?.m;r.classList.toggle('ses',v);r.classList.toggle('kis',v&&k)}
 let b=kdPartyBox.querySelector('.kd-gses');if(!b){b=kdEl('button','k-btn kd-gses');b.type='button';b.onclick=()=>{kdSvGrup();b.blur()};kdPartyBox.append(b)}
 const y=(ic?KD_SV_IK.kap+'<span>Sesten ayrıl</span>':KD_SV_IK.tel+'<span>'+(S.size?'Sese katıl · '+S.size+' kişi':'Grubu sesli ara')+'</span>');if(b.dataset.h!==y){b.dataset.h=y;b.innerHTML=y}b.classList.toggle('var',!ic&&S.size>0)}
/* ---- oyuncu menüsü ve sohbet kutusu ---- */
{const o=kdPlayerMenu;kdPlayerMenu=function(id){const r=o.apply(this,arguments),w=document.getElementById('kd-oyuncu'),s=w?.querySelector('.kd-row');if(s&&id){const q=kdEl('button','k-btn','Sesli ara');q.type='button';q.disabled=!!kdRoomUI?.info(id)?.muted;q.onclick=()=>{w.remove();kdSvAra(id)};s.insertBefore(q,s.children[1]||null)}return r}}
{const o=kdStartChat;kdStartChat=function(){const dur=o.apply(this,arguments),y=document.querySelector('#kd-chat .kc-write');if(y){const b=kdEl('button','kc-ara');b.type='button';b.innerHTML=KD_SV_IK.tel;b.hidden=true;b.onclick=()=>{const v=y.querySelector('select').value;b.blur();if(v==='!grup')kdSvGrup();else if(v&&!kdKanal(v))kdSvAra(v)};y.insertBefore(b,y.querySelector('.kc-send'))}
 return()=>{kdSvVazgec();kdSvKartKapat();kdSvCik(true);kdSv.grup.clear();return dur?.()}}}
function kdSvSohbet(){const b=document.querySelector('#kd-chat .kc-ara');if(!b)return;const v=b.parentNode.querySelector('select').value,g=v==='!grup'&&!!kdParty,k=!!v&&!kdKanal(v)&&!!kdNetOf(v);b.hidden=!g&&!k;const t=g?(kdSv.oda?.tip==='grup'?'Sesli sohbetten ayrıl':'Grupla sesli konuş'):'Sesli ara';if(b.title!==t){b.title=t;b.setAttribute('aria-label',t)}}
document.addEventListener('change',e=>{if(e.target.closest?.('#kd-chat .kc-write'))setTimeout(kdSvSohbet)});
/* ---- ayarlar bölümü ---- */
let kdSvAyg=[[],[]];
async function kdSvAygit(){try{const L=await navigator.mediaDevices.enumerateDevices();kdSvAyg=[L.filter(d=>d.kind==='audioinput'),L.filter(d=>d.kind==='audiooutput')].map(l=>l.filter(d=>d.deviceId&&d.deviceId!=='communications'))}catch(_){}if(!kdAyPen.hidden&&kdAyBol==='konus')kdAyCiz()}
navigator.mediaDevices?.addEventListener?.('devicechange',()=>{kdSvAygit();if(kdSv.oda&&!kdSvM.mikVar)kdSvM.mikAc().then(h=>{kdSv.hata=h;kdSvSonra()})});
{const o=kdAyIc;kdAyIc=function(){if(kdAyBol!=='konus')return o.apply(this,arguments);const a=kdSvAyar,sec=(ad,k,L)=>'<label class="kd-svsec"><span>'+ad+'</span><select data-svs="'+k+'"><option value="">Varsayılan</option>'+L.filter(d=>d.deviceId!=='default').map((d,i)=>'<option value="'+esc(d.deviceId)+'"'+(a[k]===d.deviceId?' selected':'')+'>'+esc(d.label||ad+' '+(i+1))+'</option>').join('')+'</select></label>',r=(ad,k,min,max,st,y)=>'<label class="k-rng"><span>'+ad+'</span><input type="range" min="'+min+'" max="'+max+'" step="'+st+'" value="'+a[k]+'" data-svr="'+k+'"><b>'+y(a[k])+'</b></label>';
 return '<h4>Konuşma biçimi</h4><div class="k-seg">'+[['bas','Bas konuş'],['alg','Ses algılama'],['acik','Hep açık']].map(([k,n])=>'<button type="button" class="k-btn '+(a.mod===k?'on':'')+'" data-svm="'+k+'">'+n+'</button>').join('')+'</div>'+
  (a.mod==='bas'?'<div class="k-row kd-svtus"><span>Konuşma tuşu</span><button type="button" class="k-btn" data-svt="1">'+(kdSvTusBek?'Bir tuşa bas…':esc(kdSvTusAd(a.tus)))+'</button></div>':a.mod==='alg'?r('Algılama eşiği','esik',-70,-20,1,KD_SV_YZ.esik)+'<p class="note">Konuşurken çubuk çizgiyi geçmeli, sessizken altında kalmalı.</p>':'<p class="note">Mikrofonun görüşme boyunca hep açık kalır; ortam sesi de gider.</p>')+
  '<h4>Mikrofon</h4>'+sec('Mikrofon','giris',kdSvAyg[0])+r('Mikrofon düzeyi','mik',.2,3,.05,KD_SV_YZ.mik)+'<div class="kd-svol"><i></i>'+(a.mod==='alg'?'<u></u>':'')+'</div><label class="chk"><input type="checkbox" data-svg="1" '+(a.gurultu?'checked':'')+'> Gürültü engelleme</label><button type="button" class="k-btn" data-svd="1">'+(kdSv.dene?'Denemeyi bitir':'Mikrofonu dene')+'</button><p class="note">'+(kdSv.deneH?esc(kdSv.deneH):kdSv.dene?'Kendi sesini az sonra duyarsın. Kulaklık tak.':'Aygıt adları, mikrofona izin verince görünür.')+'</p>'+
  '<h4>Gelen ses</h4>'+sec('Hoparlör','cikis',kdSvAyg[1])+r('Konuşma sesi','ses',0,1,.05,KD_SV_YZ.ses)+r('Konuşulurken oyun sesini kıs','kis',0,90,5,KD_SV_YZ.kis)}}
const KD_SV_YZ={esik:v=>v+' dB',mik:v=>'%'+Math.round(v*100),ses:v=>'%'+Math.round(v*100),kis:v=>'%'+v};
{const o=kdAyCiz;kdAyCiz=function(){const r=o.apply(this,arguments);if(kdAyBol==='konus'&&!kdAyPen.hidden)kdSvOlcer();else if(kdSv.dene)kdSvDene(false);return r}}
async function kdSvDene(v){kdSv.dene=v;kdSv.deneH='';if(v){const h=await kdSvM.dene(true).catch(()=>'Mikrofon açılamadı.');if(h){kdSv.dene=false;kdSv.deneH=h}else kdSvAygit()}else{kdSvM.dene(false);if(!kdSv.oda)kdSvM.bitir()}kdSvKapi();if(!kdAyPen.hidden&&kdAyBol==='konus')kdAyCiz()}
let kdSvOlT=0;function kdSvOlcer(){cancelAnimationFrame(kdSvOlT);const c=()=>{const e=kdAyPen.hidden||kdAyBol!=='konus'?null:$('#kdAySol .kd-svol');if(!e)return;const y=v=>Math.max(0,Math.min(100,(v+75)/60*100));kdSv.sv*=.94;e.firstChild.style.width=(kdSvM.mikVar?y(20*Math.log10(Math.max(1e-5,kdSv.sv))):0)+'%';const u=e.querySelector('u');if(u)u.style.left=y(kdSvAyar.esik)+'%';e.classList.toggle('ac',kdSv.acik===1&&kdSvM.mikVar);kdSvOlT=requestAnimationFrame(c)};c()}
kdAyPen.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.svm){kdSvAyar.mod=d.svm;kdSvYaz();kdSvM.ayarla();kdSvKapi();kdAyCiz();kdSvCiz()}else if(d.svt){kdSvTusBek=!kdSvTusBek;kdAyCiz()}else if(d.svd)kdSvDene(!kdSv.dene);else if(d.ay==='konus')kdSvAygit()});
kdAyPen.addEventListener('input',e=>{const k=e.target.dataset.svr;if(!k)return;kdSvAyar[k]=+e.target.value;e.target.parentNode.querySelector('b').textContent=KD_SV_YZ[k](kdSvAyar[k]);kdSvYaz();kdSvM.ayarla()});
kdAyPen.addEventListener('change',e=>{const d=e.target.dataset;if(d.svs){kdSvAyar[d.svs]=e.target.value;kdSvYaz()}else if(d.svg){kdSvAyar.gurultu=e.target.checked;kdSvYaz()}else return;kdSvM.ayarla();if(d.svs!=='cikis'&&kdSvM.mikVar)kdSvM.mikAc().then(h=>{kdSv.hata=h;kdSvCiz()})});
kdAyPen.addEventListener('kdkapandi',()=>{kdSvTusBek=false;if(kdSv.dene)kdSvDene(false)});
addEventListener('pagehide',()=>kdSvCik(true));
window.__ses={d:()=>({oda:kdSv.oda&&{tip:kdSv.oda.tip,hazir:kdSv.oda.hazir},ara:!!kdSv.ara,cal:kdSv.cal?.tip||'',grup:[...kdSv.grup.keys()].length,hata:kdSv.hata,mik:kdSvM.mikVar,uye:[...kdSvM.U.values()].map(u=>({ad:u.ad,durum:u.durum,ms:u.ms,kayip:u.kayip,gizli:u.gizli,kon:u.kon,top:u.top}))}),ara:id=>kdSvAra(id),cevap:v=>kdSvCevap(v),grup:()=>kdSvGrup(),cik:()=>kdSvCik(),oyuncu:()=>[...kdFast].map(([id,f])=>[id,kdSvAd(f.netId)]),act:a=>kdRoomUI.act(a),parti:()=>kdParty,bas:v=>kdSvBas(v),ayar:o=>{Object.assign(kdSvAyar,o);kdSvYaz();kdSvM.ayarla();kdSvKapi();kdSvCiz()},pen:()=>{kdAyAc('konus');kdSvAygit()},menu:id=>kdPlayerMenu(id),M:kdSvM};
