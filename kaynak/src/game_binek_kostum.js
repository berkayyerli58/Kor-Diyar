/* =================== BİNEK KOSTÜMÜ (294) ===================
   P.kos.binek atın yalnız görünüşünü değiştirir: sahiplik, seviye, hız, çağırma, takip ve Ctrl+G at sisteminde (game_at.js) kalır.
   Model atın kendi nesnesine çocuk olarak girer; at gizlenir, oturma yeri modelin kd_otur kemiğinden okunur. Modeller: tools/binek → assets/binek/<takım>.glb
   Efekt takımın satırını (KD_KOS_FX) okur; KD_BINEK_FX yalnız bineğe özel farkları yazar. Gerçek ışık yoktur. */
const KD_BK=new Map(),KD_BK_SINIR=3,kdBkV=new THREE.Vector3(),kdBkW=new THREE.Vector3(),kdBkQ=new THREE.Quaternion(),kdBkM=new THREE.Matrix4();
const kdBinekKos=(p=P)=>{const k=p===P&&kdKosDeneme?.binek||p?.kos?.binek;const d=kdKosTanim(k);return d?.tur==='binek'?d:null};
function kdBkYukle(t){
 let k=KD_BK.get(t);if(k){k.t=now;return k.s}const url='assets/binek/'+t+'.glb';k={t:now,kul:0,url,g:null};KD_BK.set(t,k);
 k.s=(async()=>{const g=await kdLoadAsset(url);if(typeof buildCharLOD==='function')await buildCharLOD(g.scene);k.g=g;return g})();k.s.catch(()=>KD_BK.delete(t));return k.s}
// Kullanılmayan eski binekler bellekten silinir; ardı ardına denemek hafızayı şişirmez.
function kdBkSupur(){
 if(KD_BK.size<=KD_BK_SINIR)return;let f=KD_BK.size-KD_BK_SINIR;for(const [t,k] of [...KD_BK].filter(([,k])=>k.g&&!k.kul&&now-k.t>4).sort((a,b)=>a[1].t-b[1].t)){if(f--<=0)break;KD_BK.delete(t);KD_ASSET_CACHE.delete('native:'+k.url);
  k.g.scene.traverse(o=>{if(!o.isMesh)return;for(const g of LODG.get(o.geometry)||[o.geometry])g?.dispose();for(const m of [].concat(o.material)){for(const a in m)if(m[a]?.isTexture){m[a].dispose();m[a].image?.close?.()}m.dispose()}})}}
function kdBkKur(g,d){
 const t=d.takim,kok=SkeletonUtils.clone(g.scene),obj=new THREE.Group(),mats=[];obj.add(kok);
 kok.traverse(o=>{if(!o.isMesh)return;o.material=reg(o.material.clone());const m=o.material;m.envMapIntensity=d.yans??1.3;m.emissiveIntensity=d.isi??1.5;m.side=THREE.DoubleSide;mats.push(m);o.castShadow=Q.shadow!=='none';o.receiveShadow=true;o.frustumCulled=false});
 const mixer=new THREE.AnimationMixer(kok),acts={};for(const c of g.animations)acts[c.name]=mixer.clipAction(c);const an=new Anim({obj,mixer,acts,mats});an.kdBlend=true;an.loop('idle');an.update(Math.random()*4);obj.updateMatrixWorld(true);
 const B={};kok.traverse(o=>{if(o.isBone||o.name==='kd_otur')B[o.name]=o});KD_BK.get(t).kul++;return {t,d,obj,an,mats,B,otur:B.kd_otur,isi:d.isi??1.5}}
function kdBkYik(b){if(!b)return;b.an.reset();b.obj.removeFromParent();b.obj.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose()});for(const m of b.mats){const i=typeof csmMats!=='undefined'?csmMats.indexOf(m):-1;if(i>=0)csmMats.splice(i,1);if(typeof csm!=='undefined')csm?.shaders?.delete(m);m.dispose()}const k=KD_BK.get(b.t);if(k){k.kul=Math.max(0,k.kul-1);k.t=now}}
// Atı kostüme sokar ya da kostümü çıkarır. Model inene kadar eski görünüş durur.
function kdBkGiydir(m,d){
 const t=d?.takim||'';if(!m||m.kdBkT===t||m.kdBkT===undefined&&!t)return;m.kdBkT=t;if(!t){kdBkSoy(m);return}
 kdBkYukle(t).then(g=>{if(m.kdBitti||m.kdBkT!==t)return;kdBkSoy(m);const b=kdBkKur(g,d);m.kdBk=b;m.obj.add(b.obj);m.body.visible=false;m.kdAsil??={profile:m.profile,rest:m.rest};m.profile={...m.profile,side:d.yan,drop:.80,fore:.07};m.rest=m.seat=kdMountReadSeat(m);m.kdOlumB=null;
  if(m.obj.parent===scene)kdPetPuff(m.obj.position.x,m.obj.position.y,m.obj.position.z,KD_KOS_FX[t].ton,1,1.7);if(m===AT?.m)kdAtTazele()})
 .catch(e=>{console.warn('Binek kostümü',t,e);if(m.kdBkT===t)m.kdBkT=undefined;if(throttle('bkhata',6))log('Binek kostümü yüklenemedi. Bağlantını kontrol et.','#ff8a70')})}
function kdBkSoy(m){const b=m?.kdBk;if(!b)return;m.kdBk=null;kdBkFxSil(m);kdBkYik(b);if(m.body)m.body.visible=true;if(m.kdAsil){m.profile=m.kdAsil.profile;m.rest=m.seat=m.kdAsil.rest;m.kdAsil=null}m.kdOlumB=null}
/* ---- yürüyüş: klip hızı gerçek ilerlemeye eşitlenir, ayak kaymaz ---- */
function kdBkTik(m,dt,v,don){
 const b=m.kdBk,d=b.d,uz=Math.hypot(camera.position.x-m.obj.position.x,camera.position.z-m.obj.position.z);const esik=b.kos?3.2:3.9;b.kos=v>esik;const ad=b.kos?'run':v>.22?'walk':don?'turn':'idle',hz=ad==='run'?Math.max(.62,Math.min(1.5,v/d.hiz[1])):ad==='walk'?Math.max(.6,Math.min(1.7,v/d.hiz[0])):1,on=b.an.cur;
 b.an.loop(ad,hz);if(b.an.cur!==on&&on&&(ad==='run'||ad==='walk')){const q=on.getClip().name;if(q==='run'||q==='walk')b.an.cur.time=on.time/on.getClip().duration%1*b.an.cur.getClip().duration}
 b.bir=(b.bir||0)+dt;const ad_=uz<45?1:uz<90?2:4;if(frameN%ad_===0||!dt){b.an.update(b.bir);b.bir=0}
 const n=b.isi*(1+.26*Math.sin(now*2.3+m.obj.id)+.10*Math.sin(now*6.1));for(const q of b.mats)q.emissiveIntensity=n}
{const o=kdMountTick;kdMountTick=function(m,dt,x,y,z,yaw,speed){if(m?.id==='at'&&m.kdBk)kdBkTik(m,Math.max(0,Math.min(.1,dt)),m.speed+(speed-m.speed)*.5);return o.apply(this,arguments)}}
{const o=kdMountReadSeat;kdMountReadSeat=function(m){const b=m.kdBk;if(!b?.otur)return o(m);m.obj.updateWorldMatrix(true,false);m.obj.updateMatrixWorld(true);const M=kdBkM.copy(m.obj.matrixWorld).invert().multiply(b.otur.matrixWorld),p=new THREE.Vector3().setFromMatrixPosition(M),e=M.elements;
 return {p,pitch:Math.atan2(e[9],e[10])*.8,roll:Math.atan2(e[1],e[0])*.8}}}
{const o=kdMountDispose;kdMountDispose=function(m){if(m?.kdBk){m.kdBitti=true;kdBkSoy(m)}return o(m)}}
{const o=KdAt.prototype.ciz;KdAt.prototype.ciz=function(dt){const b=this.m?.kdBk;if(b&&b.d.adim!=='nal')this.nal=9;const r=o.call(this,dt);if(b&&this.m.obj.visible)kdBkTik(this.m,dt,this.hiz,this.don);return r}}
// Nal sesi yalnız toynaklı bineklerde; ötekiler pati basar.
{const at=KD_NAL.at,pati=[.86,[.13,.24],'pati'];Object.defineProperty(KD_NAL,'at',{configurable:true,get:()=>mount?.kdBk&&mount.kdBk.d.adim!=='nal'?pati:at})}
// Ölüm sahnesinde bineğin kendi kemikleri oynar.
const KD_BK_OLUM={neck1:'b1',neck2:'b2',head:'bas',b1onL:'oU',b1onR:'oU',b2onL:'oL',b2onR:'oL',b1arL:'aU',b1arR:'aU',b2arL:'aL',b2arR:'aL'};
{const o=kdAtKemikler;kdAtKemikler=function(m){if(!m.kdBk)return o(m);return m.kdOlumB??=Object.entries(KD_BK_OLUM).map(([n,k])=>{const b=m.kdBk.B[n];return b?{b,k,s:n.endsWith('L')?1:n.endsWith('R')?-1:0,q:b.quaternion.clone()}:null}).filter(Boolean)}}

/* ---- efekt: hale, duman, kıvılcım, elektrik ve arkada kalan iz ---- */
const KD_BINEK_FX={kor:{kivilcim:20,simsek:0},bicici:{kure:9},gunes:{yildiz:14,kivilcim:8},gok:{simsek:8},melek:{duman:[0x6a0c18,0x0c0a0e,1.3],simsek:2},goksel:{yildiz:16,kure:9},yilan:{kure:9,yaprak:0},buz:{yildiz:15,simsek:2.5},bosluk:{simsek:8},kuzgun:{yaprak:8},kurt:{simsek:6,yildiz:7},geyik:{yildiz:14,yaprak:3},bronz:{kivilcim:12,simsek:3},anka:{kivilcim:24},sovalye:{yildiz:16},yarasa:{kure:12},seytan:{kivilcim:22},zincir:{kivilcim:14},firtina:{simsek:14},saat:{simsek:5},tutulma:{kure:12},hilal:{yildiz:16,simsek:2},deniz:{kure:16},diken:{yaprak:10},abis:{simsek:7},ilahi:{yildiz:18}};
const kdBkFxSatir=new Map(),kdBkFx=t=>kdBkFxSatir.get(t)||(kdBkFxSatir.set(t,{...KD_KOS_FX[t],...KD_BINEK_FX[t],ejder:null}),kdBkFxSatir.get(t));
const KD_BK_YER={d:[['b1onL',.17,.05],['b1onR',.17,.05],['chest',.30,.05],['spine2',.32,.02],['hips',.32,0],['b3onL',.13,0],['b3onR',.13,0],['b1arL',.20,0],['b1arR',.20,0],['b3arL',.13,0],['b3arR',.13,0],['neck1',.24,.05],['head',.20,0],['tail1',.18,0],['tail2',.16,0],['tail3',.14,0]],
 b:[['b2L0',.12,0],['b2R0',.12,0],['spine2',.32,0],['hips',.34,.02],['karin',.42,.05],['b3L0',.10,.1],['b3R0',.10,.1],['b2L2',.12,0],['b2R2',.12,0],['b3L2',.10,.1],['b3R2',.10,.1],['tail3',.16,0],['tail5',.14,0],['b2L1',.12,0],['b2R1',.12,0]]};
const KD_IZ_N=22,KD_IZ_VS='attribute vec4 iz;attribute vec3 kr;varying vec4 vI;varying vec3 vC;void main(){vI=iz;vC=kr;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const KD_IZ_FS=`varying vec4 vI;varying vec3 vC;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){float e=abs(vI.x),y=vI.w,k=1.-vI.y,d=n(vec2(vI.z*2.2-t*.35,vI.x*2.4))*.62+n(vec2(vI.z*5.3-t*.8,vI.x*5.))*.38,g=exp(-e*e*(y>.5?4.2:7.))*(1.-smoothstep(.72,1.,e)),a=g*pow(k,1.5)*(.25+1.15*d)*smoothstep(0.,.10,vI.y),c=y>.5?0.:exp(-e*e*40.)*pow(k,2.6)*(.35+.9*d);
 a*=y>.5?.60:.58;vec3 q=mix(vC,vec3(1.),c*.45);if(a<.003)discard;gl_FragColor=vec4(q*(a+c*.24),a*(y>.5?.30:.16));}`;
let kdIzMat=null;
function kdBkFxKur(m){
 const b=m.kdBk,B=b.B,L=(b.d.bocek?KD_BK_YER.b:KD_BK_YER.d),d=kdDumanKur({obj:m.obj});d.bones=L.map(y=>B[y[0]]?[B[y[0]],y[1]*b.d.kal*1.5,y[2],new THREE.Vector3()]:null).map((q,i,A)=>q||A.find(Boolean)&&[...A.find(Boolean).slice(0,3),new THREE.Vector3()]).filter(Boolean);
 d.kalin=1.7;const S=4,g=new THREE.BufferGeometry(),I=[];kdKosDin(g,'position',S*KD_IZ_N*2,3);kdKosDin(g,'iz',S*KD_IZ_N*2,4);kdKosDin(g,'kr',S*KD_IZ_N*2,3);for(let a=0;a<S;a++)for(let i=0;i<KD_IZ_N-1;i++){const q=(a*KD_IZ_N+i)*2;I.push(q,q+1,q+2,q+1,q+3,q+2)}g.setIndex(I);
 kdIzMat??=new THREE.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:KD_IZ_VS,fragmentShader:KD_IZ_FS,side:THREE.DoubleSide,...kdKosBirim});const s=new THREE.Mesh(g,kdIzMat);s.frustumCulled=false;s.renderOrder=4;s.name='kd_binek_iz';scene.add(s);
 // izin çıktığı yerler: yerde geniş bir şerit, kuyruk ucu ve iki kanat ucu (kanatsızda arka ayaklar)
 const son=n=>{let x=B[n+'5']||B[n+'4']||B[n+'3']||B[n+'2']||B[n+'1'];return x},k=son('tail')||B.karin||B.hips,w=B.w2L?[B.w2L,B.w2R]:b.d.bocek?[B.b3L3||B.b3L2,B.b3R3||B.b3R2]:[B.b4arL,B.b4arR];
 return m.kdBkD={d,s,iz:[[null,b.d.kal*.52,1,0],[k,.19,0,7],[w[0],B.w2L?.15:.12,0,B.w2L?6:2],[w[1],B.w2L?.15:.12,0,B.w2L?6:2]].map(q=>({b:q[0],w:q[1],yer:q[2],y:q[3],L:[]})),yol:0,x:1e9,z:0,t:0}}
function kdBkFxSil(m){const f=m?.kdBkD;if(!f)return;m.kdBkD=null;kdDumanSil({kdDuman:f.d});f.s.removeFromParent();f.s.geometry.dispose()}
function kdBkFxTik(m,dt,ben){
 const b=m?.kdBk;if(!b)return;const o=m.obj,uz=Math.hypot(camera.position.x-o.position.x,camera.position.z-o.position.z),q=qk==='potato'?0:qk==='low'?.5:1,gor=KD_DUMAN.ac&&q&&o.visible&&uz<(ben?60:32);if(!gor){kdBkFxSil(m);return}
 const F=m.kdBkD||kdBkFxKur(m),d=F.d,f=kdBkFx(b.t),s=Math.min(.05,dt),g=KD_DUMAN.guc*q*(ben?1:.5),A=d.m.geometry.attributes,x=o.position.x,z=o.position.z,atla=Math.hypot(x-F.x,z-F.z);
 if(atla>4){for(const k of d.P)k.y=k.o+1;for(const k of F.iz)k.L.length=0;F.hiz=0}else F.hiz=(F.hiz||0)+((dt>0?Math.min(14,atla/dt):0)-(F.hiz||0))*Math.min(1,dt*8);F.x=x;F.z=z;const hiz=F.hiz,kos=Math.min(1,hiz/7);
 for(const k of d.bones)k[0].getWorldPosition(k[3]);
 const dog=(ad,T,oran,yer,buyut=1,sil)=>{if(!(oran>0))return;d.t[ad]=(d.t[ad]||0)+s*oran*g;let n=0;while(d.t[ad]>=1&&n++<6){d.t[ad]-=1;kdKosDog(d,T,f,yer(),sil);const k=d.P[d.no];k.b*=buyut;k.vx+=-Math.sin(o.rotation.y)*kos*.5;k.vz+=-Math.cos(o.rotation.y)*kos*.5}},V=kdBkV,y=()=>kdKosNokta(d,V),ay=()=>{const L=b.d.bocek?[9,10,5,6]:[9,10],k=d.bones[L[Math.floor(Math.random()*L.length)]]||d.bones[0];V.copy(k[3]);V.x+=(Math.random()-.5)*.3;V.z+=(Math.random()-.5)*.3;V.y=gY(V.x,V.z)+.05+Math.random()*.10;return V};
 dog('0',0,(9+hiz*.7)*f.duman[2],y,1.75);dog('1',1,f.yildiz*.8,y,1.35);dog('2',2,f.kure*.8,y,1.5);dog('3',3,f.yaprak*.8,y,1.5);dog('5',5,f.kivilcim*.8,y,1.4);
 if(kos>.12){dog('a0',0,13*kos,ay,2.0);dog('a1',f.kivilcim>8?5:1,11*kos,ay,1.25)}
 let n=0;const koy=(x,y,z,u,b,sd,a,c,T)=>{A.position.setXYZ(n,x,y,z);A.kd.setXYZW(n,u,b,sd,a);A.kr.setXYZW(n,c.r,c.g,c.b,T);n++},nab=.86+.14*Math.sin(now*1.9),hc=kdKosR(f.hale[0]),hw=f.hale[1]*nab*.62*Math.min(1.3,KD_DUMAN.guc);
 for(const [i,w] of [[2,2.3],[4,2.4],[11,1.5],[13,1.3],[7,1.2],[8,1.2]]){const e=d.bones[i];if(e)koy(e[3].x,e[3].y,e[3].z,0,w*b.d.kal,i*1.7,hw,hc,4)}
 for(const k of d.P){k.y+=s;if(k.y>=k.o)continue;const u=k.y/k.o;k.vy+=k.g*s;k.x+=(k.vx+Math.sin(now*1.7+k.s)*.04)*s;k.z+=(k.vz+Math.cos(now*1.4+k.s)*.04)*s;k.v+=k.vy*s;koy(k.x,k.v,k.z,u,k.T===0?k.b*(1+1.5*u):k.b,k.s,k.a,k.c,k.T)}
 d.m.geometry.setDrawRange(0,n);d.m.visible=n>0;A.position.needsUpdate=A.kd.needsUpdate=A.kr.needsUpdate=true;kdDumanMat.uniforms.px.value=innerHeight*.95;kdDumanMat.uniforms.t.value=now%600;
 if(f.simsek)kdKosSimsek(d,s,[[f,null,f.simsek]],f,g);
 // iz: her uçtan geçilen yol saklanır, yaklaşık bir saniyede söner
 F.t+=s;F.yol+=atla<4?atla:0;const ekle=F.t>.045;if(ekle)F.t=0;const G=F.s.geometry.attributes,c1=kdKosR(f.ton),c2=kdKosR(f.duman[0]);let v=0;
 for(const k of F.iz){
  if(k.b){k.b.getWorldPosition(V).sub(o.position);if(!k.o||atla>4)k.o=V.clone();else k.o.lerp(V,1-Math.exp(-s*k.y));V.copy(k.o).add(o.position)}else V.set(x,gY(x,z)+.07,z);for(const p of k.L)p.o+=s;if(ekle){k.L.unshift({x:V.x,y:V.y,z:V.z,o:0,k:kos,u:F.yol});if(k.L.length>KD_IZ_N-1)k.L.pop()}
  const L=[{x:V.x,y:V.y,z:V.z,o:0,k:kos,u:F.yol},...k.L],c=k.yer?c2:c1;
  for(let i=0;i<KD_IZ_N;i++){const p=L[Math.min(i,L.length-1)],r=L[Math.min(i+1,L.length-1)],h=L[Math.max(0,Math.min(i-1,L.length-1))],om=k.yer?1.0:.62,u=Math.min(1,p.o/om+(1-p.k)*.999);
   kdBkW.set(h.x-r.x,h.y-r.y,h.z-r.z);if(k.yer)kdBkW.set(-kdBkW.z,0,kdBkW.x);else kdBkW.cross(kdDumanC2.set(camera.position.x-p.x,camera.position.y-p.y,camera.position.z-p.z));const l=kdBkW.length()||1,w=k.w*(k.yer?.75+.5*u:1-.45*u);kdBkW.multiplyScalar(w/l);
   for(const y of[-1,1]){const X=p.x+kdBkW.x*y,Z=p.z+kdBkW.z*y;G.position.setXYZ(v,X,k.yer?gY(X,Z)+.07:p.y+kdBkW.y*y,Z);G.iz.setXYZW(v,y,u,p.u,k.yer);G.kr.setXYZ(v,c.r,c.g,c.b);v++}}}
 G.position.needsUpdate=G.iz.needsUpdate=G.kr.needsUpdate=true;F.s.visible=kos>.03||F.iz[0].L.some(p=>p.k>.05&&p.o<1);kdIzMat.uniforms.t.value=now%600}

/* ---- dükkân vitrini: at yanında değilken denenen binek oyuncunun yanında durur; kapanınca kaybolur ---- */
let kdBkVit=null;
function kdBkVitrin(dt){
 const d=kdKosDeneme?.binek&&!AT?.m&&!mount?kdBinekKos():null,v=kdBkVit;if(v&&(!d||v.t!==d.takim)){kdBkVit=null;v.kdBitti=true;kdBkFxSil(v);kdBkYik(v.kdBk);v.obj.removeFromParent()}
 if(!d)return;if(!kdBkVit){const q=kdBkVit={t:d.takim,obj:new THREE.Group(),kdBk:null};// pencere solda açılır: binek ekranın sağında durur
  let fx=P.x-camera.position.x,fz=P.z-camera.position.z,fl=Math.hypot(fx,fz)||1,yer=null;fx/=fl;fz/=fl;for(const [s,i] of [[2.6,.4],[2.6,1.6],[2.2,-.6],[-2.6,.4]]){const x=P.x-fz*s+fx*i,z=P.z+fx*s+fz*i;if(walkable(x,z)){yer=[x,z];break}}yer??=[P.x+1.5,P.z];
  q.obj.position.set(yer[0],gY(...yer),yer[1]);q.obj.rotation.y=Math.atan2(-fx*.62+fz*.78,-fz*.62-fx*.78);kdBkYukle(d.takim).then(g=>{if(q.kdBitti||kdBkVit!==q)return;q.kdBk=kdBkKur(g,d);q.obj.add(q.kdBk.obj);scene.add(q.obj);kdPetPuff(...q.obj.position.toArray(),KD_KOS_FX[d.takim].ton,1,1.7)}).catch(e=>{console.warn('Binek vitrini',e)});return}
 if(kdBkVit.kdBk){kdBkTik(kdBkVit,dt,0);kdBkFxTik(kdBkVit,dt,true)}}
/* ---- her kare ---- */
{const o=update;update=function(dt){const r=o.apply(this,arguments);if(started&&me)try{const d=kdBinekKos();if(AT?.m){kdBkGiydir(AT.m,d);kdBkFxTik(AT.m,dt,true)}kdBkVitrin(dt);kdBkSupur()}catch(e){if(throttle('binekk',20))console.warn('Binek kostümü',e)}return r}}
{const o=kdAtPeer;kdAtPeer=function(a,dt){const r=o.apply(this,arguments),d=kdBinekKos(a.p);for(const m of [a.ctx?.[7],a.atY?.m])if(m?.id==='at'){kdBkGiydir(m,d);kdBkFxTik(m,dt,false)}return r}}
{const o=backToSelect;backToSelect=function(){kdKosDeneme=null;try{kdBkVitrin(0)}catch(e){}return o.apply(this,arguments)}}
window.__bk={kur:t=>{kdKosDeneme={...(kdKosDeneme||{}),binek:{type:'kostum',kos:t+'_binek'}}},sil:()=>{if(kdKosDeneme)delete kdKosDeneme.binek},dur:()=>{const m=AT?.m||kdBkVit;return {t:m?.kdBkT||m?.t,var:!!m?.kdBk,klip:m?.kdBk?.an.cur?.getClip().name,otur:m?.kdBk&&m.profile?kdMountReadSeat(m).p.toArray().map(v=>+v.toFixed(2)):null,yuklu:[...KD_BK].map(([t,k])=>t+k.kul),fx:!!m?.kdBkD}},m:()=>AT?.m||kdBkVit};
