/* =================== AYAZ DAĞLARI YARATIKLARI (Sv. 45–60), DÖRT PATRON, KOR TAŞLARI ===================
   Dört ayaklılar tools/ayaz/hayvan.py ile üretilir ve kdRigBeast ile iskeletlenir; iki ayaklılar tools/haydut/ayaz.py çıktısıdır.
   Savaş, ses ve yapay zekâ game_haydut.js ile ortaktır. Patronlar dışında kimse vurulmadan saldırmaz. */
const AY_HAYVAN={ // iskelet ölçüleri tools/ayaz/donustur.py çıktısıdır (boy=1)
 kutup:{head:[0.532, 0.785],neck:[0.337, 0.64]},
 beyazpence:{head:[0.521, 0.781],neck:[0.327, 0.637]},
 alfa:{head:[0.526, 0.779],neck:[0.332, 0.635]},
 fenrag:{head:[0.518, 0.765],neck:[0.328, 0.624]},
 tilki:{head:[0.569, 0.78],neck:[0.369, 0.62],tail:.60},
 ayi:{head:[0.459, 0.695],neck:[0.241, 0.635],heavy:.5,kalin:.12,diz:.12,jaw:.38},
 leopar:{head:[0.425, 0.84],neck:[0.245, 0.64]},
 kaplan:{head:[0.6, 0.8],neck:[0.38, 0.66]},
 gergedan:{head:[0.666, 0.677],neck:[0.441, 0.62],belly:0.338,back:0.865,horn:1,heavy:1,low:.115,jaw:.4},
 okuz:{head:[0.444, 0.6],neck:[0.284, 0.62],belly:0.36,back:0.9,horn:1,heavy:1},
 geyik:{head:[0.287, 0.658],neck:[0.155, 0.47],horn:1},
 tazi:{head:[0.432, 0.794],neck:[0.233, 0.595],heavy:.2},
 mamut:{head:[0.165, 0.764],neck:[0.086, 0.638],belly:0.386,back:0.85,on:0.358,heavy:1,kalin:.13,diz:.10,jaw:.2},
 yavrumamut:{head:[0.324, 0.721],neck:[0.24, 0.637],belly:0.369,back:0.863,on:0.517,heavy:.6,kalin:.13,diz:.10,jaw:.2},
 thormak:{head:[0.122, 0.73],neck:[0.047, 0.609],belly:0.369,back:0.813,on:0.306,heavy:1,kalin:.13,diz:.10,jaw:.2}};
Object.assign(KD_STYLES,{ay_geyik:['boynuzKanca','boynuzSavur','toynakVur','sahToynak'],ay_okuz:['agirSavur','tos','kaldir','eseleTos'],ay_tazi:['omuzVur','isirCek','ciftIsir','ustuneCik','atil'],ay_gergedan:['kaldir','agirSavur','ez','eseleTos'],ay_kaplan:['ciftPence','bogazla','pence','pusuAtil','sahPence'],ay_tilki:['ciftIsir','yandanKap','tilkiDal'],ay_kutup:['isirSilkele','yandanKap','ciftIsir','atil'],ay_beyazpence:['pence','isirCek','ciftPence','atil'],ay_alfa:['ciftIsir','isirCek','omuzVur','ustuneCik','atil'],ay_fenrag:['isirSilkele','ciftPence','isirCek','ustuneCik','atil'],
 ay_leopar:['ciftPence','bogazla','pence','pusuAtil'],ay_ayi:['pence','ciftPence','isirCek','ayiSah'],ay_yavrumamut:['agirSavur','kaldir','tos'],ay_mamut:['kaldir','agirSavur','ez','eseleTos'],ay_thormak:['agirSavur','kaldir','eseleTos','ez']});
Object.assign(KD_HYD,{
 tilki_ay:{model:'tilki',boy:1.35,hiz:6.6,yetenek:'Kar Dalışı',carp:1.5,ses:'ay_tilki',en:.62},
 kutup:{boy:1.50,hiz:6.4,yetenek:'Sürü Hamlesi',carp:1.6,ses:'ay_kutup',en:.75},
 beyazpence:{boy:1.68,hiz:6.6,yetenek:'Beyaz Pençe',carp:1.7,ses:'ay_beyaz',en:.82},
 alfa:{boy:2.45,hiz:6.6,yetenek:'Buz Dişi',carp:1.9,ses:'ay_alfa',en:1.2},
 leopar:{boy:1.75,hiz:7.8,yetenek:'Pusu',carp:1.8,ses:'ay_leopar',en:.8,atilir:1},
 ayi:{boy:2.75,hiz:4.8,yetenek:'Kutup Öfkesi',carp:1.9,ses:'ay_ayi',en:1.6,agir:1},
 yavrumamut:{boy:2.6,hiz:4.8,yetenek:'Hortum Darbesi',carp:1.6,ses:'ay_yavru',en:1.25,agir:1},
 mamut:{boy:5.4,hiz:4.6,yetenek:'Yıkıcı Hücum',carp:2.0,ses:'ay_mamut',en:2.4,agir:1},
 fenrag:{boy:4.6,hiz:7.4,yetenek:'Kış Uluması',carp:1.9,ses:'ay_fenrag',en:2.3,patron:1},
 thormak:{boy:8.2,hiz:5.4,yetenek:'Deprem Yürüyüşü',carp:2.0,ses:'ay_thormak',en:3.9,agir:1,patron:1},
 yagmaci:{iki_:1,boy:1.94,hiz:5.6,yetenek:'Kalkan Yaran',carp:1.7,ses:'ay_yagma',en:1.05,stil:'yagma'},
 baltaci:{iki_:1,boy:2.30,hiz:4.8,yetenek:'Kuzey Baltası',carp:2.0,ses:'ay_balta',en:1.3,stil:'mizrak',agir:1,iki:.52},
 kuzeynisan:{iki_:1,boy:1.84,hiz:5.6,yetenek:'Ayaz Oku',carp:1.8,ses:'ay_nisan',en:.95,stil:'okcu',menzil:14,yay:1},
 yeti:{iki_:1,isik:.92,boy:3.7,hiz:5.0,yetenek:'Buzul Savurması',carp:2.0,ses:'ay_yeti',en:1.7,stil:'pence',agir:1},
 golem:{iki_:1,isik:1.15,boy:4.4,hiz:4.0,yetenek:'Yer Yaran',carp:2.1,ses:'ay_golem',en:2.4,stil:'pence',agir:1},
 donmus:{iki_:1,isik:1.2,boy:2.02,hiz:4.9,yetenek:'Donuk Darbe',carp:1.8,ses:'ay_donmus',en:1.05,stil:'satir'},
 muhafiz:{iki_:1,isik:1.25,boy:2.18,hiz:5.1,yetenek:'Kargı Duvarı',carp:1.9,ses:'ay_muhafiz',en:1.1,stil:'mizrak',iki:.60},
 sovalye:{iki_:1,isik:1.25,boy:2.75,hiz:5.2,yetenek:'Kristal Kesik',carp:2.1,ses:'ay_sovalye',en:1.25,stil:'katana',iki:-.17},
 grumar:{iki_:1,isik:1.12,boy:6.6,hiz:5.2,yetenek:'Kar Fırtınası',carp:2.0,ses:'ay_grumar',en:3.3,stil:'pence',agir:1,patron:1},
 geyik:{boy:4.2,hiz:7.0,yetenek:'Buz Boynuzu',carp:1.7,ses:'ay_geyik',en:1.2},
 okuz:{boy:2.5,hiz:5.0,yetenek:'Boynuz Kaldırma',carp:1.8,ses:'ay_okuz',en:1.6,agir:1},
 tazi:{boy:2.5,hiz:7.2,yetenek:'Buz Çenesi',carp:1.9,ses:'ay_tazi',en:1.1,atilir:1},
 kaplan:{boy:2.35,hiz:7.4,yetenek:'Kılıç Diş',carp:2.0,ses:'ay_kaplan',en:1.4,atilir:1},
 gergedan:{boy:3.3,hiz:5.4,yetenek:'Boynuz Hücumu',carp:2.0,ses:'ay_gergedan',en:2.1,agir:1},
 trol:{iki_:1,isik:1.1,boy:4.6,hiz:4.6,yetenek:'Kaya Kıran',carp:2.0,ses:'ay_trol',en:2.3,stil:'gurz',agir:1},
 agacdev:{iki_:1,isik:1.25,boy:6.4,hiz:3.9,yetenek:'Kök Darbesi',carp:2.0,ses:'ay_agac',en:2.7,stil:'pence',agir:1},
 buzdevi:{iki_:1,isik:1.1,boy:6.0,hiz:4.5,yetenek:'Buzul Çöküşü',carp:2.1,ses:'ay_dev',en:2.8,stil:'gurz',agir:1},
 zirhlidev:{iki_:1,isik:1.2,boy:6.2,hiz:4.6,yetenek:'Dev Baltası',carp:2.2,ses:'ay_zdev',en:2.9,stil:'mizrak',agir:1,iki:.52},
 aerkon:{iki_:1,isik:1.3,boy:5.0,hiz:5.6,yetenek:'Ebedî Kış',carp:2.2,ses:'ay_aerkon',en:1.8,stil:'katana',iki:-.17,patron:1}});
// seviye, tür, ad, can/kazanç çarpanı (sohbet.js AY_ROL ile aynı)
const AY_MOB=[[45,'tilki_ay','Kar Tilkisi',.8],[46,'kutup','Kutup Kurdu',1],[47,'beyazpence','Beyaz Pençe Kurdu',1],[48,'alfa','Buz Dişli Alfa Kurt',1.8],[49,'leopar','Kar Leoparı',.95],[50,'ayi','Kutup Ayısı',1.6],[51,'yagmaci','Kuzey Yağmacısı',1],[52,'baltaci','Kuzey Baltacısı',1.4],[53,'kuzeynisan','Kuzey Nişancısı',.85],[54,'yeti','Buzul Yetisi',1.6],[55,'yavrumamut','Yavru Mamut',1.4],[56,'mamut','Kadim Mamut',2.2],[57,'golem','Buz Golemi',1.9],[58,'donmus','Donmuş Savaşçı',1],[59,'muhafiz','Buz Muhafızı',1.2],[60,'sovalye','Buz Şövalyesi',1.8],
 ['46b','geyik','Buz Boynuzlu Geyik',1.3],['47b','okuz','Misk Öküzü',1.5],['48b','tazi','Buz Tazısı',1.6],['50b','kaplan','Kılıç Dişli Kaplan',1.7],['52b','gergedan','Yünlü Gergedan',2],['53b','trol','Kar Trolü',2.1],['54b','agacdev','Donmuş Ağaç Devi',2.4],['56b','buzdevi','Buz Devi',2.8],['60b','zirhlidev','Zırhlı Dev',3]];
// Bölge hâkimleri: bölgenin en iri türünün daha da irisi. Tek başına, çok geniş alanda dolaşır; can ×6.
const AY_HAKIM={cayir:['46b','47b'],orman:['48b','54b'],nehir:['50b','48b'],avci:['52b','53b'],buzul:['53b','52b'],mamut:['56','56b'],tapinak:['57','54b'],gecit:['56b','60b'],kale:['60b','60b']},AY_HK=6;
const aySv=n=>parseInt(n,10),ayIri=n=>/b$/.test(n)&&n!=='46b'||n>=54&&n<=57||+n===50;
const AY_PATRON=[['fenrag',50,16,1200],['grumar',55,18,1500],['thormak',58,22,1800],['aerkon',65,30,3600]]; // tür, seviye, can çarpanı, yeniden doğma (sn)
for(const [lvl,tip] of AY_MOB)Object.assign(KD_HYD[tip],{ayaz:1,no:'a'+lvl,kimlik:'ay_'+lvl,...(KD_HYD[tip].iki_?{}:{hayvan:1,stil:'hayvan'})});
for(const [tip] of AY_PATRON)Object.assign(KD_HYD[tip],{ayaz:1,no:'a'+tip,kimlik:'ay_'+tip,...(KD_HYD[tip].iki_?{}:{hayvan:1,stil:'hayvan'})});
/* ---- dört ayaklı yükleme ---- */
// İskelet, ağırlık, klip ve sade örgüler önceden hesaplanıp <tür>.rig dosyasına yazılır (tools/ayaz/pisir.py); oyunda yalnız okunur, takılma olmaz.
async function ayHayvanYukle(tip,ham){const ad=KD_HYD[tip].model||tip,g=await kdLoadAsset('assets/ayaz/mob/'+ad+'.glb',{profile:'native',fresh:true});await nefesAl2();let r=null;
 if(!ham)try{const q=await cachedFetch('assets/ayaz/mob/'+ad+'.rig');if(q.ok)r=ayRigOku(g,await new Response(new Blob([await q.arrayBuffer()]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}catch(e){console.warn('Hazır iskelet okunamadı',ad,e)}
 if(!r){r=kdRigBeast(g,{...AY_HAYVAN[ad],id:'ay_'+ad});await nefesAl2();await buildCharLOD(r.scene)}if(ham)return r;
 r.userData={...r.userData,boy:1,kdHydTip:tip,dokular:[]};r.scene.traverse(o=>{if(!o.isMesh)return;const m=o.material;m.vertexColors=true;m.envMapIntensity=1.1;if(m.normalMap){m.normalMap.anisotropy=4;r.userData.dokular.push(m.normalMap)}m.shadowSide=THREE.FrontSide;if(m.map){m.map.anisotropy=4;r.userData.dokular.push(m.map)}});
 for(const t of r.userData.dokular){await nefesAl2();try{renderer.initTexture(t)}catch(_){}}KD_HYD_G.set(tip,r);return r}
function ayRigYaz(r){let me_;r.scene.traverse(o=>{if(o.isSkinnedMesh)me_=o});const g=me_.geometry,A=[],L=LODG.get(g)||[g,g,g],H={d:[],b:me_.skeleton.bones.map((b,i,B)=>[b.name,B.indexOf(b.parent),b.position.toArray()]),c:[],u:{kdGait:r.userData.kdGait}};let n=0;const ek=(ad,x)=>{while(n%4){A.push(new Uint8Array(1));n++}const u=new Uint8Array(x.buffer,x.byteOffset,x.byteLength).slice();H.d.push([ad,x.constructor.name,n,x.length]);A.push(u);n+=u.length};
 const si=g.attributes.skinIndex,sw=g.attributes.skinWeight,N=si.count,I=new Uint8Array(N*4),W=new Uint8Array(N*4);for(let i=0;i<N;i++){let t=0,b=0;const v=[0,1,2,3].map(k=>{const w=Math.round(sw.array[i*4+k]*255);t+=w;return w});for(let k=1;k<4;k++)if(v[k]>v[b])b=k;v[b]+=255-t;for(let k=0;k<4;k++){I[i*4+k]=si.array[i*4+k];W[i*4+k]=v[k]}}ek('si',I);ek('sw',W);ek('p',Float32Array.from(g.attributes.position.array));L.forEach((q,i)=>ek('i'+i,Uint32Array.from(q.index.array)));
 const T=new Map();r.animations.forEach((c,i)=>{const t0=c.tracks[0].times,k='t'+i;ek(k,Float32Array.from(t0));H.c.push([c.name,c.duration,c.userData,c.tracks.map((t,j)=>{const m='v'+i+'_'+j,q=t instanceof THREE.QuaternionKeyframeTrack;ek(m,q?Int16Array.from(t.values,v=>Math.round(v*32767)):Float32Array.from(t.values));return [t.name,q?1:0]})])});
 const h=new TextEncoder().encode(JSON.stringify(H)),p=(4-h.length%4)%4,o=new Uint8Array(4+h.length+p+n);new DataView(o.buffer).setUint32(0,h.length+p,true);o.set(h,4);o.fill(32,4+h.length,4+h.length+p);let k=4+h.length+p;for(const a of A){o.set(a,k);k+=a.length}return o}
function ayRigOku(g,buf){const hl=new DataView(buf).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl))),b0=4+hl,D={};for(const [ad,t,o,n] of H.d)D[ad]=new ({Uint8Array,Float32Array,Uint32Array,Int16Array}[t])(buf,b0+o,n);
 let src;g.scene.traverse(o=>{if(o.isMesh)src=o});const s=src.geometry,G=D.i0&&[0,1,2].map(i=>{const q=new THREE.BufferGeometry();return q}),at={position:new THREE.BufferAttribute(D.p,3),normal:s.attributes.normal,uv:s.attributes.uv,color:s.attributes.color,skinIndex:new THREE.BufferAttribute(D.si,4),skinWeight:new THREE.BufferAttribute(D.sw,4,true)};if(at.normal.count!==D.p.length/3)throw Error('köşe sayısı uyuşmuyor');G.forEach((q,i)=>{for(const k in at)q.setAttribute(k,at[k]);q.setIndex(new THREE.BufferAttribute(D['i'+i],1));q.computeBoundingBox();q.computeBoundingSphere()});LODG.set(G[0],G);
 const B=H.b.map(([n,,p])=>{const b=new THREE.Bone();b.name=n;b.position.fromArray(p);return b});let kok;H.b.forEach(([,p],i)=>p<0?kok=B[i]:B[p].add(B[i]));const m=new THREE.SkinnedMesh(G[0],src.material);m.name='KDAnimalMesh';m.add(kok);m.updateMatrixWorld(true);m.bind(new THREE.Skeleton(B));m.frustumCulled=false;const sc=new THREE.Group();sc.add(m);
 const an=H.c.map(([n,d,u,T],i)=>{const c=new THREE.AnimationClip(n,d,T.map(([ad,q],j)=>{const v=D['v'+i+'_'+j];if(!q)return new THREE.VectorKeyframeTrack(ad,D['t'+i],v);const f=new Float32Array(v.length);for(let k=0;k<f.length;k++)f[k]=v[k]/32767;return new THREE.QuaternionKeyframeTrack(ad,D['t'+i],f)}));c.userData=u;return c});return{scene:sc,animations:an,userData:{kdMeshyAnimal:true,...H.u}}}
{const _y=kdHydYukle;kdHydYukle=function(tip){return KD_HYD[tip].hayvan?ayHayvanYukle(tip):_y(tip)}}
/* ---- kamplar: her sürü doğal yerinde, 4–8 üye, yolun ve yapıların dışında ---- */
const AY_GRUP={
 cayir:[[45,45,45,45],['46b','46b','46b','46b'],[46,46,46,46,46],['47b','47b','47b','47b'],[45,45,46,46,45],[47,46,46,46,47,46]],
 orman:[[47,47,47,47,47],['48b','48b','48b','48b'],[48,47,47,47,46,47],['46b','46b','46b','46b','46b'],[49,49,49,49],[48,47,47,47,47,47,46],['54b',47,47,47]],
 nehir:[['50b','50b',49,49],[50,50,50,50],[49,49,49,49],['48b','48b','48b','48b'],[51,51,51,51,51],[50,50,'50b',49]],
 avci:[[51,51,52,51,53,51],['52b','52b','52b','52b'],[53,53,51,52,53],['53b',51,52,51,53],[52,52,51,53,51,52],['50b','50b','50b','50b']],
 buzul:[[54,54,54,54],['53b','53b','53b','53b'],[55,55,55,55,55],['52b','52b','52b','52b'],[54,54,'53b',54]],
 mamut:[[56,55,55,55,55],['52b','52b','52b','52b'],[56,56,55,55,55,55],[54,54,54,54],['56b',55,55,54]],
 tapinak:[[57,57,57,57],[58,58,58,58,58,58],['54b','54b','54b','54b'],[57,58,58,57,58],['56b',58,58,58,58]],
 gecit:[[58,58,59,58,59,58],['56b','56b',59,59],[59,59,59,59,59],[60,59,58,58,59,58],['60b',59,59,58,58],[57,57,58,59,58]],
 kale:[[60,59,59,60,59,59],['60b',60,59,59,60],[60,60,60,59,59],['60b','60b',60,60],[60,59,58,59,58,60,58]]};
const AY_KAMP=[],AY_SLOT=[],AY_PATRON_YER=[],AY_METIN=[];
function ayClearAt(x,z,m=0){if(Math.max(Math.abs(x),Math.abs(z))>AYW.walk-22||aySlope(x,z)>.46||ayFoot(x,z,3+m))return false;const r=ayRoadNear(x,z);if(r&&r.d<r.w+2.5+m)return false;const w=ayRiverNear(x,z);if(w&&w.d<w.w+2+m)return false;const l=ayLakeAt(x,z);return !(l&&l.q<1.18)}
function ayBolgeAt(x,z){let b=null,d=1e9;for(const q of AY_ZONES){if(!q.min)continue;const v=Math.hypot(x-q.x,z-q.z)/q.r;if(v<d){d=v;b=q}}return b}
function ayKampAc(zn,x,z,i){const G=AY_GRUP[zn.id],g=G[i%G.length],iri=g.some(ayIri),k0={id:'ayc_'+AY_KAMP.length,zone:zn.id,x,z,slots:[]};
 for(let k=0,j=0;k<110&&j<g.length;k++){const a=k*2.39996+i,r=1.2+Math.sqrt(k)*(iri?3:1.75),px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;if(!ayClearAt(px,pz)||k0.slots.some(s=>Math.hypot(s.pos[0]-AYO-px,s.pos[1]-pz)<(iri?6.2:3.5)))continue;const n=g[j++],s={id:'ay'+n+'_'+AY_SLOT.length,type:'ay_'+n,camp:k0.id,pos:[px+AYO,pz],ent:null,readyAt:0,lvl:aySv(n)};k0.slots.push(s);AY_SLOT.push(s)}
 AY_KAMP.push(k0)}
function ayKampKur(){if(AY_KAMP.length)return;const S=[],no={},kar=(a,b)=>((Math.sin(a*39.3468+b*11.135)*43758.5453)%1+1)%1;for(let x=-712;x<=712;x+=8)for(let z=-712;z<=712;z+=8)S.push([x+3.4*Math.sin(x*.9+z*1.9),z+3.4*Math.sin(z*.8-x*1.3)]);S.sort((a,b)=>kar(...a)-kar(...b));
 AY_PATRON.forEach(([tip],i)=>{const a=AY_ARENAS[i];AY_PATRON_YER.push({x:a[3],z:a[4],tip,i,r:a[5],slots:[{type:'ay_'+tip,pos:[a[3]+AYO,a[4]]}]})});
 for(const ara of [58,48,41])for(const [x,z] of S){if(Math.hypot(x,z-458)<206||!ayClearAt(x,z,2.5)||AY_KAMP.some(c=>Math.hypot(c.x-x,c.z-z)<ara)||AY_ARENAS.some(q=>Math.hypot(q[3]-x,q[4]-z)<q[5]+15))continue;let ok=0;for(let k=0;k<8;k++)if(ayClearAt(x+Math.cos(k*.785)*7,z+Math.sin(k*.785)*7))ok++;if(ok<6||ayGround(x,z)>190)continue;const zn=ayBolgeAt(x,z);no[zn.id]=(no[zn.id]??-1)+1;ayKampAc(zn,x,z,no[zn.id])}
 // hâkimler: bölge başına iki tane, birbirinden ve patron alanından uzak açıklıklarda
 for(const zn of AY_ZONES){const T=AY_HAKIM[zn.id];if(!T)continue;let n=0;for(const [x,z] of S){if(n>=T.length)break;if(ayBolgeAt(x,z)!==zn||Math.hypot(x-zn.x,z-zn.z)>zn.r*1.15||Math.hypot(x,z-458)<225||!ayClearAt(x,z,4)||AY_ARENAS.some(q=>Math.hypot(q[3]-x,q[4]-z)<q[5]+26)||AY_KAMP.some(c=>Math.hypot(c.x-x,c.z-z)<(c.hakim?90:19)))continue;let ok=0;for(let k=0;k<10;k++)if(ayClearAt(x+Math.cos(k*.628)*10,z+Math.sin(k*.628)*10))ok++;if(ok<8)continue;const no=T[n++],c={id:'ayh_'+AY_KAMP.length,hakim:1,zone:zn.id,x,z,slots:[]},s={id:'ay'+no+'h_'+AY_SLOT.length,type:'ay_'+no+'h',camp:c.id,pos:[x+AYO,z],ent:null,readyAt:0,lvl:aySv(no)};c.slots.push(s);AY_SLOT.push(s);AY_KAMP.push(c)}}
 ayMetinYer(S);for(const c of AY_KAMP)AY_CLEAR.push([c.x,c.z,c.hakim?12:c.slots.some(s=>ayIri(s.type.slice(3)))?9:6.5]);for(const m of AY_METIN)AY_CLEAR.push([m.x,m.z,9])}
const AY_HBOY=1.32,ayHakimMi=n=>Object.values(AY_HAKIM).flat().includes(String(n)),ayHk=t=>/^ay_\d+b?h$/.test(t||'');
/* ---- canavar tanımları ---- */
function ayMobs(){const ekle=(tip,lvl,name,q={})=>{const T=KD_HYD[tip],id=T.kimlik+(q.ek||''),d={name,model:'hyd_'+tip,lvl,band:6,quad:!!T.hayvan,hp:Math.round(kdMobHp(lvl)*(q.hp||1)),atk:Math.round(kdMobAtk(lvl)*(q.atk||1)),def:Math.round(lvl*.85),spd:T.hiz,exp:Math.round((10+5*lvl+.55*lvl*lvl)*(q.exp||1)),gold:Math.round((3+lvl*3.1)*(q.gold||1)),size:T.boy*(q.boy||1)/(T.hayvan?2.1:2.4),aggro:T.patron?15:10,count:0,zx:AYO,zz:AY_START.z,zr:20,skill:T.yetenek,sMult:T.carp,sCd:T.yay?9:8,respawn:q.bekle||16,color:'#ffffff',passive:!T.patron};KD_HYD_TIP.set(id,tip);YELKOR_STARTERS[id]=d;DEF.monsters[id]={...d,starterId:id};CFG.monsters[id]={...d,starterId:id};ZMAT[id]='frost'};
 for(const [no,tip,name,k] of AY_MOB){const x=1+(k-1)*.95,lvl=aySv(no),atk=k>=1.8?1.2:k<1?.95:1;ekle(tip,lvl,name,{hp:k,atk,exp:x,gold:x});if(ayHakimMi(no))ekle(tip,lvl,'Hâkim '+name,{ek:'h',hp:k*AY_HK,atk:atk*1.35,exp:x*AY_HK*1.15,gold:x*AY_HK*1.2,boy:AY_HBOY,bekle:600})}
 for(const [tip,lvl,k] of AY_PATRON)ekle(tip,lvl,AY_ARENAS.find(a=>a[2]===lvl)[1],{hp:k,atk:lvl>=65?1.75:1.5,exp:lvl>=65?46:28,gold:lvl>=65?70:42});ayAyarUygula()}
// Hâkim: yuvasının 26 m çevresinde ağır ağır dolaşır, ara ara kükrer, adımı yeri titretir; yere serilmez.
{const _g=kdHydGez;kdHydGez=function(e,c,dt){if(!ayHk(e.type))return _g(e,c,dt);if(!e.wp&&e.wait-dt<=0){for(let i=0;i<8;i++){const a=R(0,6.28),r=R(9,26),x=e.hx+Math.cos(a)*r,z=e.hz+Math.sin(a)*r;if(huntSafe(c.band,x,z)&&moveOk(e.x,e.z,e.x+(x-e.x)*.25,e.z+(z-e.z)*.25)){e.wp=[x,z];e.gezT=-16;e.blocked=0;break}}if(d2(e)<60&&Math.random()<.45){e.wp=null;e.wait=R(3,5);e.moving=false;e.an.lock=e.an.once('roar',.85,.2)*.95;kdHydSes(e,'vur',1);return}}
 _g(e,c,dt);if(e.moving&&d2(e)<30){e.ayAd=(e.ayAd||0)+dt;if(e.ayAd>.62){e.ayAd=0;ayKar(e.x,e.z,.8,3);if(KD_HYD[KD_HYD_TIP.get(e.type)].agir&&throttle('ayadim',.3))playSnd('hy_yer',e.x,e.z,.16,.7)}}}}
{const _c=charFor;charFor=function(kind,c,type){const ch=_c(kind,c,type);if(kind==='mob'&&ayHk(type)&&!ch.ayHk){ch.ayHk=1;const T=KD_HYD[KD_HYD_TIP.get(type)],u=ch.obj.userData,k=AY_HBOY*1.02;ch.obj.children[0].scale.multiplyScalar(k);u.kdHydOlcek*=k;u.kdPickBounds=u.kdPickBounds.map(v=>v*k)}return ch}}
{const _h=huntSafe;huntSafe=function(b,x,z){return x<-1300?walkable(x,z)&&!ayInCity(x-AYO,z):_h(b,x,z)}}
/* ---- av akışı ---- */
let ayHuntT=0;
function ayHunt(dt){kdHydAkis(dt);ayHuntT-=dt;if(ayHuntT>0)return;ayHuntT=.16;ayPatronKoy();const yak=[];let act=0;for(const s of AY_SLOT){const d=Math.hypot(s.pos[0]-P.x,s.pos[1]-P.z);if(s.ent){if(d>150&&(s.ent.state!=='chase'||d2(s.ent)>100))releaseHuntSlot(s);else act++}if(d<118)yak.push([d,s])}
 yak.sort((a,b)=>a[0]-b[0]);let n=0;for(const [d,s] of yak){if(n>=1)break;if(s.ent||s.readyAt>now||!STARTER_MODELS.has(s.type)||!ayYogVar(s))continue;if(act>=CFG.ayaz.canli){let u=null;for(let i=yak.length-1;i>=0;i--){const q=yak[i];if(q[0]<d+22||q[0]<62)break;const e=q[1].ent;if(e&&!e.dead&&e.state==='idle'&&e!==target){u=q[1];break}}if(!u)break;releaseHuntSlot(u);act--}if(spawnHuntSlot(s)){n++;act++}}}
function ayAvBirak(){for(const s of AY_SLOT)if(s.ent)releaseHuntSlot(s);for(const e of ents.slice())if(e.ayGecici||e.chief&&KD_HYD[KD_HYD_TIP.get(e.type)]?.ayaz&&!e.dead)removeEnt(e)}
function ayPatronKoy(){for(const y of AY_PATRON_YER){const [tip]=AY_PATRON[y.i],sn=CFG.ayaz.patron[tip],id='ayr_'+y.i;if(ents.some(q=>q.huntSlot?.id===id)||Math.hypot(y.x+AYO-P.x,y.z-P.z)>200||!STARTER_MODELS.has('ay_'+tip))continue;const c=CFG.monsters['ay_'+tip],m=spawnMob('ay_'+tip,false,y.x+AYO,y.z);if(!m)continue;m.huntSlot={id,pos:[y.x+AYO,y.z]};m.elite=true;m.passive=false;m.slamAt=now+1e9;m.ozelAt=now+5;m.chief={...c,respawn:sn};m.hp=m.maxhp=c.hp;m.face=0}
 for(const e of ents.slice())if(e.ayGecici&&now>e.ayGecici&&!e.dead)removeEnt(e)}
/* ---- patron saldırıları: hepsi yerde önceden görünür ---- */
// Araziye oturan uyarı alanı: kenarı bellidir, içi dolunca vuruş iner.
function ayTehlike(x,z,r,sn,renk,vur){const n=40,m=4,p=[],q=[],I=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=i/n*6.28319,R0=r*j/m,X=x+Math.cos(a)*R0,Z=z+Math.sin(a)*R0;p.push(X-x,gY(X,Z)+.13,Z-z);q.push(j/m,0);if(i<n&&j<m){const k=j*(n+1)+i;I.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(q,2));g.setIndex(I);const u={c:{value:new THREE.Color(renk)},k:{value:0}},o=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,vertexShader:'varying float v;void main(){v=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float v;uniform vec3 c;uniform float k;void main(){float e=smoothstep(.93,.96,v),f=step(v,k)*(.20+.30*smoothstep(k-.25,k,v));gl_FragColor=vec4(mix(c*.55,c,max(e,f)),max(max(e*.95,f),.16)*smoothstep(0.,.08,k));}'}));
 o.position.set(x,0,z);o.renderOrder=4;addFx(o,sn+.06,(f,k)=>{u.k.value=Math.min(1,k*(sn+.06)/sn);if(k>=1)g.dispose()});later(sn,()=>{if(vur&&!dead&&canBeHit()&&!inSafe()&&Math.hypot(P.x-x,P.z-z)<r)vur()})}
const ayBuzT=()=>AY_BUZM??=reg(new THREE.MeshStandardMaterial({color:0xa9d8f2,roughness:.14,metalness:.05,emissive:0x0c3a5c,flatShading:true,envMapIntensity:1.6}));let AY_BUZM=null,AY_BUZG=null;
function ayBuzGeo(){if(AY_BUZG)return AY_BUZG;const g=[];for(let i=0;i<6;i++){const a=i*1.047+.4,h=i?R(1.1,1.9):2.9,q=new THREE.ConeGeometry(i?.24:.40,h,5,1).translate(0,h/2-.1,0);q.rotateZ(i?-.42:0.04);q.rotateY(a);q.translate(i?Math.cos(a)*.34:0,0,i?-Math.sin(a)*.34:0);g.push(q)}return AY_BUZG=mergeGeometries(g)}
function ayBuzCik(x,z,s=1){const m=new THREE.Mesh(ayBuzGeo(),ayBuzT()),y=gY(x,z);m.position.set(x,y,z);m.rotation.y=R(0,6.28);m.castShadow=true;addFx(m,1.5,(f,k)=>{const u=k<.10?k/.10:k>.72?1-(k-.72)/.28:1;m.scale.set(s,s*Math.max(.01,u),s);m.position.y=y-(1-u)*.4});playSnd('ay_buz',x,z,.55,R(.9,1.1))}
function ayIt(e,L){let n=0;const a=Math.atan2(P.x-e.x,P.z-e.z),f=()=>{if(dead||++n>7)return;const x=P.x+Math.sin(a)*L/7,z=P.z+Math.cos(a)*L/7;if(moveOk(P.x,P.z,x,z)){P.x=x;P.z=z}later(.028,f)};f()}
function ayKar(x,z,r,n=12){for(let i=0;i<n;i++){const a=i/n*6.283;ayAnim.puf?.(x+Math.cos(a)*r*.7,gY(x,z)+.25,z+Math.sin(a)*r*.7,Math.cos(a)*2.2,1.1,Math.sin(a)*2.2,1.3)}}
function ayCagir(e,tip,n,sn=45){const id=KD_HYD[tip].kimlik;kdHydIste(tip);if(!STARTER_MODELS.has(id))return;const v=ents.filter(q=>q.ayGecici&&!q.dead).length;for(let i=0;i<Math.min(n,6-v);i++){const a=e.face+Math.PI*(.5+i),x=e.x+Math.sin(a+i*.4)*5,z=e.z+Math.cos(a+i*.4)*5;if(!walkable(x,z))continue;const m=spawnMob(id,true,x,z);if(!m)continue;m.guard=true;m.passive=false;m.ayGecici=now+sn;m.state='chase';ayKar(x,z,1.4,8)}}
function ayPatronOzel(e){if(dead||e.dead||now<(e.ozelAt||0)||e.state!=='chase'||!canBeHit()||inSafe()||e.kdUzak||e.an.lock>0)return;const tip=KD_HYD_TIP.get(e.type),d=d2(e),c=cfgOf(e),oran=e.hp/e.maxhp,ofke=oran<(tip==='aerkon'?.25:.4);if(d>24)return;
 if(ofke&&!e.ayOfke){e.ayOfke=1;e.an.once('roar',1,.15);e.an.lock=1.1;kdHydSes(e,'vur',1);pop(e.x,gY(e.x,e.z)+KD_HYD[tip].boy+1,e.z,'Öfkelendi','sk');ringFx(e.x,gY(e.x,e.z)+.2,e.z,9,0x9fe4ff,.9);ayKar(e.x,e.z,4,16);e.ozelAt=now+1.6;return}
 e.ozelAt=now+(ofke?5.5:9);const k=e.ozelK=(e.ozelK??-1)+1,dmg=c.atk*KD_MOB_TEMPO.dmg*(ofke?1.2:1),can=()=>!e.dead&&ents.includes(e),ad=t=>pop(e.x,gY(e.x,e.z)+KD_HYD[tip].boy+.9,e.z,t,'sk'),x0=e.x,z0=e.z,B=0x2f9cff,vur=(q,it=0)=>()=>{if(!can())return;hurtMe(dmg*q,false,e,true);if(it)ayIt(e,it)},yon=Math.atan2(P.x-e.x,P.z-e.z);kdHydSes(e,'vur',1);
 // koşu hattı: önce şerit görünür, sonra patron o çizgide atılır
 const atil=(L,r,q,it,bekle=.9)=>{e.an.lock=bekle+.75;e.face=yon;const n=Math.ceil(L/(r*1.3));for(let i=1;i<=n;i++)ayTehlike(x0+Math.sin(yon)*L*i/n,z0+Math.cos(yon)*L*i/n,r,bekle+.45*i/n,0xff7a2a,e.ayVur!==k&&(()=>{if(e.ayVur===k||!can())return;e.ayVur=k;hurtMe(dmg*q,false,e,true);if(it)ayIt(e,it)}));later(bekle,()=>{if(!can())return;e.an.once('run',1.25,.1);e.an.lock=.5;let t=0;const f=()=>{if(!can()||t>=1)return;t+=.07;const x=x0+Math.sin(yon)*L*t,z=z0+Math.cos(yon)*L*t;if(!moveOk(e.x,e.z,x,z))return;e.x=x;e.z=z;if(t%.21<.07)ayKar(x,z,r*.6,5);later(.032,f)};f()})};
 if(tip==='fenrag'){const s=k%4;if(s===0){ad('Sürü Çağrısı');e.an.once('roar',1,.15);e.an.lock=1.2;later(.9,()=>can()&&ayCagir(e,'kutup',ofke?3:2))}else if(s===1){ad('Buz Isırığı');e.an.once('atk2',.9,.14);ayTehlike(P.x,P.z,2.8,.8,B,vur(1.4));{const x=P.x,z=P.z;later(.8,()=>can()&&ayBuzCik(x,z,.8))}}else if(s===2){ad('Kar Hamlesi');atil(Math.min(17,d+5),2.2,1.5,3)}else{ad('Kış Uluması');e.an.once('roar',.85,.15);e.an.lock=1.5;ayTehlike(x0,z0,8.5,1.25,B,vur(1.15,5));later(1.25,()=>can()&&ayKar(x0,z0,7,20))}}
 else if(tip==='grumar'){const s=k%4;if(s===0){ad('Yer Döven');e.an.once('atk3',.85,.14);e.an.lock=1.7;ayTehlike(x0+Math.sin(yon)*2,z0+Math.cos(yon)*2,6.4,1.05,0xff7a2a,vur(1.4,4.5));later(1.05,()=>{if(can()){kdHydSars(e,2);ayKar(x0,z0,5,16)}})}else if(s===1){ad('Buz Kayası');e.an.once('atk1',.8,.14);const x=P.x,z=P.z;ayTehlike(x,z,3.2,1.25,B,vur(1.5));ayKayaAt(e,x,z,.55,.70)}else if(s===2){ad('Savurma');e.an.once('atk2',.9,.14);e.an.lock=1.1;ayTehlike(x0+Math.sin(yon)*3.2,z0+Math.cos(yon)*3.2,4.4,.75,0xff7a2a,vur(1.1,8))}else{ad('Kar Fırtınası');e.an.once('roar',.9,.15);for(let i=0;i<(ofke?9:6);i++)later(.35*i,()=>{if(!can()||dead)return;const x=P.x+R(-3.5,3.5),z=P.z+R(-3.5,3.5);ayTehlike(x,z,2.4,.9,B,vur(.8));later(.9,()=>can()&&ayBuzCik(x,z,.7))})}}
 else if(tip==='thormak'){const s=k%3;if(s===0){ad('Yıkıcı Hücum');atil(Math.min(22,d+8),3.2,1.7,6,1.1)}else if(s===1){ad('Çiğneme');e.an.once('atk3',.9,.14);e.an.lock=2.2;for(let i=0;i<3;i++)later(.55*i,()=>{if(!can()||dead)return;const x=x0+(P.x-x0)*Math.min(1,6/Math.max(1,d)),z=z0+(P.z-z0)*Math.min(1,6/Math.max(1,d));ayTehlike(x,z,3.6,.8,0xff7a2a,vur(1.0));later(.8,()=>{if(can()){kdSaberDebris(x,gY(x,z)+.05,z,yon,1.5,false,true);playSnd('hy_yer',x,z,.7,.8)}})})}
  else{ad('Deprem');e.an.once('atk3',.8,.14);e.an.lock=2.4;[[5,1.1],[10,1.7],[15,2.3]].forEach(([r,t])=>later(t-.7,()=>{if(!can())return;ayTehlike(x0,z0,r,.7,0xff7a2a,null);later(.7,()=>{if(!can())return;ayKar(x0,z0,r,18);playSnd('hy_yer',x0,z0,.75,.75);const q=Math.hypot(P.x-x0,P.z-z0);if(q<r&&q>r-5&&!dead&&canBeHit()&&!inSafe())hurtMe(dmg*1.25,false,e,true)})}))}}
 else{const s=k%5;if(s===0){ad('Buz Fırtınası');e.an.once('roar',.9,.15);e.an.lock=1;for(let i=0;i<(ofke?14:9);i++)later(.26*i,()=>{if(!can()||dead)return;const x=P.x+R(-4.5,4.5),z=P.z+R(-4.5,4.5);ayTehlike(x,z,2.3,.85,B,vur(.8));later(.85,()=>can()&&ayBuzCik(x,z,.9))})}
  else if(s===1){ad('Donmuş Zemin');e.an.once('atk1',.8,.14);const x=P.x,z=P.z;ayTehlike(x,z,6,1.2,B,()=>{});later(1.2,()=>{if(!can())return;decal(x,z,TX.crack,0x9fd8f4,12,6,.75);for(let i=0;i<8;i++)later(.75*i,()=>{if(can()&&!dead&&canBeHit()&&!inSafe()&&Math.hypot(P.x-x,P.z-z)<6)hurtMe(dmg*.35,false,e,false)})})}
  else if(s===2){ad('Muhafızlar, bana!');e.an.once('roar',1,.15);e.an.lock=1.2;later(.8,()=>can()&&ayCagir(e,'muhafiz',ofke?4:2))}
  else if(s===3){ad('Dev Kılıç Darbesi');e.an.once('atk1',.62,.14);e.an.lock=1.7;for(let i=0;i<6;i++){const x=x0+Math.sin(yon)*(2.4+i*2.1),z=z0+Math.cos(yon)*(2.4+i*2.1);ayTehlike(x,z,2.5,1.05+i*.07,0xff7a2a,()=>{if(!can()||e.ayVur===k)return;e.ayVur=k;hurtMe(dmg*1.9,false,e,true);ayIt(e,3)});later(1.05+i*.07,()=>can()&&ayBuzCik(x,z,1.05))}}
  else{ad('Kristal Patlaması');e.an.once('atk3',.8,.14);e.an.lock=1.6;for(let i=0;i<8;i++){const a=yon+i*.785;for(const r of [4,8]){const x=x0+Math.sin(a)*r,z=z0+Math.cos(a)*r;ayTehlike(x,z,1.9,1.15+r*.04,B,()=>{if(!can()||now<(e.ayKr||0))return;e.ayKr=now+.3;hurtMe(dmg*1.2,false,e,true)});later(1.15+r*.04,()=>can()&&ayBuzCik(x,z,1))}}}}}
function ayKayaAt(e,x,z,bekle,sure){later(bekle,()=>{if(e.dead)return;const m=new THREE.Mesh(kdChips()[1],ayBuzT()),a=[e.x,gY(e.x,e.z)+KD_HYD[KD_HYD_TIP.get(e.type)].boy*.95,e.z],y=gY(x,z);m.scale.setScalar(2.6);m.castShadow=true;addFx(m,sure,(f,k)=>{m.position.set(a[0]+(x-a[0])*k,a[1]+(y-a[1])*k+Math.sin(Math.PI*k)*3.4,a[2]+(z-a[2])*k);m.rotation.set(k*6,k*4,0);if(k>=1&&!f.ayB){f.ayB=1;ayBuzCik(x,z,1);ayKar(x,z,2.4,10)}})})}
{const _p=kdPatronOzel;kdPatronOzel=function(e){return KD_HYD[KD_HYD_TIP.get(e.type)]?.ayaz?ayPatronOzel(e):_p(e)}}
/* ---- türe özgü güçlü vuruşlar ---- */
// Ayı, mamut, yeti, golem ve baltacı yere serilmez; seri vuruşa rağmen karşılık verir.
{const _k=kdKnockDown;kdKnockDown=function(e,d){const T=e&&KD_HYD[KD_HYD_TIP.get(e.type)];return T?.ayaz&&T.agir||ayHk(e?.type)?false:_k(e,d)}}
{const _v=kdHydVur;kdHydVur=function(e,c,m){const tip=KD_HYD_TIP.get(e.type);_v(e,c,m);if(m<=1||!KD_HYD[tip]?.ayaz||e.chief)return;const u=e.an.cur?.getClip()?.userData?.kdHit||.8,t=u/1.12,ad=e.an.cur?.getClip()?.name,ok=()=>!e.dead&&e.an.cur?.getClip()?.name===ad;
 if(['yeti','yavrumamut','okuz','geyik'].includes(tip))later(t+.02,()=>{if(ok()&&canBeHit()&&!inSafe()&&d2(e)<reach(e)+1.2)ayIt(e,tip==='yeti'?4.5:3)});
 else if(['golem','trol','agacdev','buzdevi','zirhlidev'].includes(tip)){const x=e.x,z=e.z;const rr=tip==='golem'?4.6:6;ayTehlike(x,z,rr,t,0x2f9cff,()=>{if(ok())hurtMe(c.atk*.8*KD_MOB_TEMPO.dmg,false,e,true)});later(t,()=>{if(ok())for(let i=0;i<4;i++){const a=e.face+(i-1.5)*.6;ayBuzCik(x+Math.sin(a)*3.4,z+Math.cos(a)*3.4,.62)}})}
 else if(tip==='mamut'||tip==='gergedan'){const a=Math.atan2(P.x-e.x,P.z-e.z),x=e.x,z=e.z,L=Math.min(7,Math.max(0,d2(e)-1));let k=0;const f=()=>{if(!ok()||k>=1)return;k+=.12;const nx=x+Math.sin(a)*L*k,nz=z+Math.cos(a)*L*k;if(moveOk(e.x,e.z,nx,nz)){e.x=nx;e.z=nz;ayKar(nx,nz,1.6,3)}later(.03,f)};later(Math.max(.05,t-.3),f);later(t,()=>{if(ok()&&canBeHit()&&!inSafe()&&d2(e)<reach(e)+1)ayIt(e,5)})}}}
/* =================== KOR TAŞLARI: karanlık buz kayası, içinden akan mavi damar, üstünde kar =================== */
const AY_METIN_AD={45:['Kırağı Kor Taşı','#7fd0ff',[46,45]],50:['Donmuş Kor Taşı','#4fb4ff',[50,49]],55:['Buzul Kor Taşı','#38e0e8',[54,55]],60:['Fırtına Kor Taşı','#8a9cff',[59,58]],65:['Buz Kralı Kor Taşı','#c8f4ff',[60,59]]},AY_METIN_SV={cayir:45,orman:45,nehir:50,avci:50,buzul:55,mamut:55,tapinak:60,gecit:60,kale:65};
function ayMetinYer(S){for(const ara of [130,100])for(const [x,z] of S){if(AY_METIN.length>=34)break;if(AY_METIN.some(m=>Math.hypot(m.x-x,m.z-z)<ara)||Math.hypot(x,z-458)<212||AY_ARENAS.some(q=>Math.hypot(q[3]-x,q[4]-z)<q[5]+14)||AY_KAMP.some(c=>Math.hypot(c.x-x,c.z-z)<15)||!ayClearAt(x,z,3))continue;let ok=0;for(let k=0;k<8;k++)if(ayClearAt(x+Math.cos(k*.785)*6,z+Math.sin(k*.785)*6,1)&&Math.abs(ayGround(x+Math.cos(k*.785)*3,z+Math.sin(k*.785)*3)-ayGround(x,z))<1.2)ok++;if(ok<7)continue;const zn=ayBolgeAt(x,z),lvl=AY_METIN_SV[zn.id];if(lvl===65&&AY_METIN.filter(m=>m.lvl===65).length>=3)continue;AY_METIN.push({x,z,lvl,zn:zn.id,key:'aym'+lvl+'_'+AY_METIN.length})}}
const AY_MGEO=new Map();
function ayMetinGeo(lvl,no){const id=lvl+'_'+no%2;if(AY_MGEO.has(id))return AY_MGEO.get(id);const q=(lvl-45)/5,b=1+.09*q,sd=71+q*13+no%2*5,p=[],h=(4.3+.25*(no%2))*b,r=1.35*b,K=o=>kdKorRock({nu:56,nv:56,...o});p.push(K({h,r,sides:5+q%3,taper:.40,twist:.30+.1*q,lean:.04*(no%2?1:-1),seed:sd,cuts:9,flat:.78,tip:.82}));
 for(let i=0;i<2+(q>2?1:0);i++){const a=1.1+i*2.3+no;p.push(K({h:h*(.52-.11*i),r:r*.50,sides:4+i,taper:.55,lean:.16*(Math.cos(a)>0?1:-1),seed:sd+i+3,cuts:7,flat:.9,nu:26,nv:22,at:[Math.cos(a)*r*.86,0,Math.sin(a)*r*.62]}))}
 const o={body:mergeGeometries(p),h,r:r*1.2};AY_MGEO.set(id,o);return o}
function ayMetinMat(renk){const u={kDmg:{value:0},kFlash:{value:0},kTile:{value:kdKorTile()},kT:kdKorU.t},m=new THREE.MeshStandardMaterial({map:tex('cliff_side','diff',1,true),normalMap:tex('cliff_side','nor',1),roughness:.42,metalness:.0,color:0xffffff,emissive:new THREE.Color(renk),emissiveIntensity:1,envMapIntensity:1.2});m.normalScale.set(1.3,1.3);
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 kP,kQ;varying vec2 kUv;').replace('#include <begin_vertex>','#include <begin_vertex>\nkP=position;kQ=normal;kUv=uv;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 kP,kQ;varying vec2 kUv;uniform sampler2D kTile;uniform float kDmg,kFlash,kT;')
  .replace('#include <map_fragment>',`#include <map_fragment>
   vec3 kA=texture2D(kTile,kUv*vec2(.27,.36)+.13).rgb,kB=texture2D(kTile,kUv*vec2(.66,.86)+.51).rgb;float kY=clamp(kP.y/4.,0.,1.);
   float kW=.055+.10*kDmg,kL=1.-smoothstep(kW*.2,kW,kA.g),kI=(1.-smoothstep(.0,.05+.05*kDmg,kB.g))*.45,kD=exp(-kA.g*6.);
   float kO=dot(diffuseColor.rgb,vec3(.33));diffuseColor.rgb=mix(vec3(kO)*vec3(.30,.37,.50),vec3(.10,.22,.36),kD*.6)*(.75+.5*kA.b);
   float kKar=smoothstep(.42,.70,normalize(kQ).y+(kB.b-.5)*.35);diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.7*kL),vec3(.80,.87,.96),kKar);kL*=1.-kKar;kI*=1.-kKar;kD*=1.-kKar;`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.92,kKar);')
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {float kS=.5+.5*sin(kT*1.3-kP.y*1.7+kA.b*5.);vec3 kV=normalize(vViewPosition);float kF=pow(1.-clamp(abs(dot(normalize(vNormal),kV)),0.,1.),3.);
   totalEmissiveRadiance=mix(emissive,vec3(1.),kL*.35*kS)*(kL*(.75+.65*kS+.9*kDmg)+kI*(.35+.4*kS+.6*kDmg)+kD*(.10+.35*kDmg)+kF*.10*(1.-kKar))+mix(emissive,vec3(1.),.5)*kFlash*.2;}`)};
 m.customProgramCacheKey=()=>'ay-metin-1';m.userData.kor=u;return reg(m)}
{const old=buildStone;buildStone=function(c,type){if(!/^aym\d/.test(type||''))return old(c,type);const no=+type.split('_')[1],geo=ayMetinGeo(c.lvl,no),g=new THREE.Group(),mat=ayMetinMat(c.color),body=new THREE.Mesh(geo.body,mat),orbit=new THREE.Object3D();body.castShadow=body.receiveShadow=true;body.name='ay_metin';const rune=new THREE.Mesh(new THREE.PlaneGeometry(.01,.01),new THREE.MeshBasicMaterial({transparent:true,opacity:0}));rune.visible=false;g.add(body,orbit,rune);g.rotation.y=(no*1.7)%6.283;g.userData={cr:orbit,rune,mat,mats:[mat],shape:'kor',body,skm:1,aym:1,kor:mat.userData.kor,h:geo.h,r:geo.r,kdPickBounds:[-geo.r,0,-geo.r,geo.r,geo.h,geo.r]};return g}}
{const old=kdKorGround;kdKorGround=function(e,c){old(e,c);const u=e.obj.userData;if(!u.aym)return;const m=u.korGround.material;m.fragmentShader=SK_MZEMIN_FS.replace('vec3(.105,.075,.050)','vec3(.16,.24,.36)').replace('c*L*d*.55','c*L*(.45+d*.6)');m.needsUpdate=true}}
let aySisT=0;function ayMetinSis(dt){aySisT-=dt;if(aySisT>0)return;aySisT=.32;for(const m of AY_METIN){const e=m.ent;if(!e||e.dead)continue;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d>46)continue;const a=R(0,6.28);ayAnim.puf?.(e.x+Math.cos(a)*1.9,gY(e.x,e.z)+.2,e.z+Math.sin(a)*1.9,Math.cos(a)*.25,.35,Math.sin(a)*.25,2.2)}}
function ayStones(){AY_METIN.forEach((m,i)=>{if(ents.some(e=>e.korKey===m.key))return;const [ad,renk,G]=AY_METIN_AD[m.lvl];SEALDEF[m.key]={...SEALDEF.s2,name:ad,lvl:m.lvl};CFG.stones[m.key]={...CFG.stones.s2,name:ad,lvl:m.lvl,hp:skMetinHp(m.lvl),guard:'ay_'+G[i%2],color:renk,respawn:m.lvl===65?900:180,count:1,gCount:3,waves:3,zx:m.x+AYO,zz:m.z,zr:0,skill:'Ayaz Dalgası',sDmg:m.lvl*3,def:m.lvl,exp:m.lvl*52,gold:m.lvl*20};const e=spawnStone(m.key);e.korKey=m.key;e.x=m.x+AYO;e.z=m.z;e.obj.position.set(e.x,gY(e.x,e.z),e.z);m.renk=renk;m.ent=e});ayAyarUygula()}
/* ---- sınama ---- */
window.__aym={
 bosluk(){let n=0,u=0,mx=0;const h=[0,0,0,0];for(let x=-704;x<=704;x+=16)for(let z=-704;z<=704;z+=16){if(!ayClearAt(x,z,1)||Math.hypot(x,z-458)<215)continue;let d=1e9;for(const c of AY_KAMP)d=Math.min(d,Math.hypot(c.x-x,c.z-z));n++;u+=d;mx=Math.max(mx,d);h[d<25?0:d<40?1:d<60?2:3]++}const t={};for(const q of AY_SLOT)t[q.type.slice(3)]=(t[q.type.slice(3)]||0)+1;return JSON.stringify([n,(u/n).toFixed(1),mx|0,h,t,AY_KAMP.filter(c=>c.hakim).map(c=>c.zone+c.slots[0].type.slice(3)).join()])},
 hakim(i){const c=AY_KAMP.filter(q=>q.hakim)[i];return this.git(c.x,c.z+11).concat(c.slots[0].type)},
 async pisir(tip){const o=ayRigYaz(await ayHayvanYukle(tip,true));let t='';for(let i=0;i<o.length;i+=32768)t+=String.fromCharCode.apply(null,o.subarray(i,i+32768));return btoa(t)},
 say:()=>[AY_KAMP.length,AY_SLOT.length,AY_METIN.length,AY_METIN.map(m=>m.lvl).join()],
 git(x,z){P.x=x+AYO;P.z=z;P.y=gY(P.x,P.z);return [zoneName(),walkable(P.x,P.z)]},
 kamp(i){const c=AY_KAMP[i];return this.git(c.x+7,c.z+7).concat(c.slots.map(s=>s.lvl).join())},
 kampTur2:n=>AY_KAMP.findIndex(c=>c.slots.length>3&&c.slots.some(s=>s.type==='ay_'+n)),
 kampTur:n=>AY_KAMP.findIndex(c=>c.slots.some(s=>s.lvl===n)),
 metin(i){const m=AY_METIN[i];face=Math.atan2(-1,-1);return this.git(m.x+3.4,m.z+3.4).concat(m.key)},
 patron(i){const y=AY_PATRON_YER[i];return this.git(y.x,y.z+9)},
 dogur(tip){const e=spawnMob(KD_HYD[tip].kimlik,false,P.x,P.z);if(e){e.kdVitrin=1;e.hydT=1;e.elite=false}return !!e},
 yakin(){const o={};let v=0,y=0;for(const s of AY_SLOT){const d=Math.hypot(s.pos[0]-P.x,s.pos[1]-P.z);if(d<118){y++;if(s.ent)v++}}for(const e of ents)if(!e.dead&&d2(e)<70&&KD_HYD_TIP.has(e.type))o[e.type+':'+e.state]=(o[e.type+':'+e.state]||0)+1;return JSON.stringify([v,y,o])},
 ozel(i,k){const e=ents.find(q=>q.huntSlot?.id==='ayr_'+i);if(!e)return 'yok';e.state='chase';e.ozelK=k-1;e.ozelAt=0;e.an.lock=0;return [cfgOf(e).name,e.hp,e.maxhp,+d2(e).toFixed(1)]},
 // denge ölçümü: verilen kademe silahla yalnız normal saldırı; [öldürme süresi sn, kaybedilen can %, gelen vuruş]
 dov(id,t,plus,lvl,iz){P.lvl=lvl;window.__plus=plus;__eq(t);P.lvl=lvl;calc();P.hp=S.hp;god=false;dead=false;const e=spawnMob(id,false,P.x+2.4,P.z);if(!e)return 'model yok';const pt=KD_HYD[KD_HYD_TIP.get(id)].patron;e.elite=!!pt;if(pt){e.chief={...CFG.monsters[id]};e.slamAt=1e9}const c=cfgOf(e);e.hp=e.maxhp=c.hp;cmdAttack(e);let s=0,kay=0,n=0,h=P.hp;while(!e.dead&&s<240){__fast(1,33);s+=.033;if(P.hp<h){kay+=h-P.hp;n++}P.hp=h=S.hp;if(!CMD||CMD.e!==e)cmdAttack(e);if(iz&&s%4<.033)iz.push([s|0,e.state,'hd'+Math.hypot(e.x-e.hx,e.z-e.hz).toFixed(1),'bl'+(+e.blocked||0).toFixed(1),+d2(e).toFixed(2),e.hp,CMD?.k,e.an.cur?.getClip()?.name,me.an.cur?.getClip()?.name,+e.an.lock.toFixed(1),+me.an.lock.toFixed(1)].join(' '))}const r=[id,c.lvl,c.hp,+s.toFixed(1),Math.round(100*kay/S.hp),n,S.atk|0,S.hp|0];if(!e.dead)removeEnt(e);cancelCmd();return JSON.stringify(r)},
 tasVur(i){const e=AY_METIN[i].ent,o=[e.hp];for(const k of [.74,.49,.24,0]){e.hp=e.maxhp*k+1;hurtEnt(e,.01,'normal');__fast(60,33);o.push([Math.round(e.hp),e.dead,ents.filter(q=>q.korGuard||q.guard&&!q.dead).map(q=>q.type).join('+')].join(' '))}return JSON.stringify(o)},
 dusen(t,n,o={}){const r={};for(let i=0;i<n;i++)for(const [id,q] of kdOzDusen({type:t,...o}))r[id]=(r[id]||0)+q;for(const k in r)r[k]=+(100*r[k]/n).toFixed(2);return JSON.stringify([t,r])},
 async panel(l){const o=[];for(const [k,v] of l){if(v)Object.assign(ayPS,v);const b=document.createElement('button');b.dataset.ayp=k;$('#admBd').append(b);b.click();await new Promise(r=>setTimeout(r,900));__fast(10,33);o.push(k+' '+[Math.round(P.x-AYO),Math.round(P.z),AY_SLOT.length,CFG.ayaz.kapali.length,ayW.ad,ents.filter(e=>e.guard&&!e.dead).length].join(','))}return o.join('\n')},
 tanri(v=true){god=v;return P.hp=S.hp},
 bak(y,p,d){yaw=y;pitch=p;distT=dist=d}, sure:()=>AY_HAYVAN};
