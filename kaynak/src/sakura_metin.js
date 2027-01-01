/* =================== GÜLÇAN METİNLERİ: göğe yazılmış kaya, saman halat, kâğıt sarkıtlar ===================
   Kristal yoktur. Üç biçim: dikili yazıt, yarılmış koca kaya, üç kardeş taş. Hepsi kodla üretilir.
   Seviye ve can anahtarda yazılıdır (skm<seviye>_<sıra>); sohbet.js aynı formülü kullanır. */
const SK_METIN=[],SK_METIN_AD={cayir:['Kiraz Yazıtı','#ff6a4a'],bambu:['Bambu Yazıtı','#a8c84a'],kizil:['Nehir Yazıtı','#3fb8c8'],koy:['Terk Edilmiş Yazıt','#e0a04a'],sis:['Sis Yazıtı','#8f9fd8'],tapinak:['Lanet Yazıtı','#b058d0'],mezar:['Mezar Yazıtı','#6fc8a0'],ejder:['Ejder Yazıtı','#ff8a30'],kale:['Kızıl Ay Yazıtı','#ff3a2a']};
const skMetinHp=l=>kdDengeTas(kdDn(),l);
// Haritanın boş yerlerine eşit aralıklarla dağıtılır; aynı tohum herkeste aynı yeri verir.
function skMetinYer(){
 if(SK_METIN.length)return;const S=[];for(let x=-744;x<=744;x+=12)for(let z=-744;z<=744;z+=12)S.push([x+7*Math.sin(x*1.7+z*.9),z+7*Math.sin(z*1.3-x*.7)]);
 const kar=(a,b)=>((Math.sin(a*12.9898+b*78.233)*43758.5453)%1+1)%1;S.sort((a,b)=>kar(...a)-kar(...b));
 for(const ara of [135,105,86,72])for(const [x,z] of S){if(SK_METIN.length>=62)break;if(SK_METIN.some(m=>Math.hypot(m.x-x,m.z-z)<ara)||Math.hypot(x,z-240)<228||SK_ARENAS.some(q=>Math.hypot(q[3]-x,q[4]-z)<q[5]+16)||SK_CAMPS.some(c=>Math.hypot(c.x-x,c.z-z)<17)||!skClearAt(x,z,3))continue;
  let ok=0;for(let k=0;k<8;k++)if(skClearAt(x+Math.cos(k*.785)*6,z+Math.sin(k*.785)*6,1)&&Math.abs(skGround(x+Math.cos(k*.785)*3,z+Math.sin(k*.785)*3)-skGround(x,z))<1.1)ok++;if(ok<7)continue;
  const zn=skBolgeAt(x,z),lvl=zn.min+(SK_METIN.length*3)%(zn.max-zn.min+1);SK_METIN.push({x,z,zn:zn.id,lvl,key:'skm'+lvl+'_'+SK_METIN.length,ek:[]})}
 // Yedek yerler: aynı bölgede, öteki taşlardan ve kamplardan uzak.
 const dolu=SK_METIN.map(m=>[m.x,m.z]);for(const [x,z] of S){if(dolu.some(p=>Math.hypot(p[0]-x,p[1]-z)<24)||Math.hypot(x,z-240)<228||SK_CAMPS.some(c=>Math.hypot(c.x-x,c.z-z)<12)||SK_ARENAS.some(q=>Math.hypot(q[3]-x,q[4]-z)<q[5]+16)||!skClearAt(x,z,2))continue;
  const zn=skBolgeAt(x,z).id;let m=null;for(const q of SK_METIN)if(q.zn===zn&&q.ek.length<4&&(!m||q.ek.length<m.ek.length)&&![[q.x,q.z],...q.ek].some(p=>Math.hypot(p[0]-x,p[1]-z)<55))m=q;if(!m)continue;
  let ok=0;for(let k=0;k<8;k++)if(skClearAt(x+Math.cos(k*.785)*4,z+Math.sin(k*.785)*4)&&Math.abs(skGround(x+Math.cos(k*.785)*3,z+Math.sin(k*.785)*3)-skGround(x,z))<1.1)ok++;if(ok<7)continue;m.ek.push([x,z]);dolu.push([x,z])}
}
/* ---- biçim ---- */
const SK_MGEO=new Map();
function skMetinHalat(P,yy,L,C){ // kayanın gerçek çevresini izleyen burma halat ve kâğıtlar
 const n=40,R_=new Float32Array(n);for(let i=0;i<P.count;i++){const y=P.getY(i);if(Math.abs(y-yy)>.16)continue;const x=P.getX(i),z=P.getZ(i),k=Math.floor(((Math.atan2(z,x)/6.28318+1)%1)*n)%n;R_[k]=Math.max(R_[k],Math.hypot(x,z))}
 for(let q=0;q<3;q++)for(let i=0;i<n;i++)if(!R_[i])R_[i]=Math.max(R_[(i+1)%n],R_[(i+n-1)%n]);
 for(let q=0;q<2;q++){const o=R_.slice();for(let i=0;i<n;i++)R_[i]=Math.max(o[i],(o[(i+1)%n]+o[(i+n-1)%n])/2)}
 const at=(t,r=0,y=0)=>{const f=((t%1+1)%1)*n,i=f|0,g=f-i,m=R_[i%n]*(1-g)+R_[(i+1)%n]*g+.055+r,a=(t+.5/n)*6.28318;return new THREE.Vector3(Math.cos(a)*m,yy+y+.05*Math.sin(a*2+1),Math.sin(a)*m)};
 for(const f of [0,1/2]){const c=new THREE.CatmullRomCurve3(Array.from({length:90},(_,i)=>{const t=i/90,w=t*44+f*6.28318*1;return at(t,.030*Math.cos(w),.050*Math.sin(w))}),true);L.push(new THREE.TubeGeometry(c,200,.058,6,true))}
 for(let k=0;k<7;k++){const t=k/7+.04,a=(t+.5/n)*6.28318,p=at(t,.09,-.05),g=new THREE.BufferGeometry(),v=[],u=[],w=.105,d=[-Math.sin(a),Math.cos(a)],o=[Math.cos(a),Math.sin(a)];let y=0,s=0;const pts=[[0,0,0]];for(let j=0;j<4;j++){s=j%2?0:.10;pts.push([s,-(j+1)*.15,.012*(j%2)])}
  for(let j=0;j<4;j++){const A=pts[j],B=pts[j+1],V=(q,e)=>[p.x+d[0]*(q[0]-.05+e*w)+o[0]*q[2],p.y+q[1],p.z+d[1]*(q[0]-.05+e*w)+o[1]*q[2]],a0=V(A,0),a1=V(A,1),b0=V(B,0),b1=V(B,1);v.push(...a0,...b0,...a1,...a1,...b0,...b1);u.push(0,0,0,1,1,0,1,0,0,1,1,1)}
  g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.computeVertexNormals();C.push(g)}}
function skMetinGeo(tur,lvl){const id=tur+'_'+Math.floor((lvl-25)/7);if(SK_MGEO.has(id))return SK_MGEO.get(id);
 const b=1+.10*Math.floor((lvl-25)/7),p=[],L=[],C=[],sd=31+tur*13+Math.floor(lvl/7),kaya=(o)=>kdKorRock({nu:54,nv:50,...o});let h,r;
 if(tur===0){h=4.3*b;r=1.6*b;p.push(kaya({h,r:1.52*b,sides:4,taper:.20,twist:.06,lean:.02,seed:sd,cuts:6,flat:.46,tip:.88}))}
 else if(tur===1){h=3.3*b;r=1.85*b;p.push(kaya({h,r:1.62*b,sides:9,taper:.42,twist:.2,lean:-.03,seed:sd,cuts:10,flat:.88,tip:.90}))}
 else{h=4.0*b;r=1.7*b;p.push(kaya({h,r:.92*b,sides:5,taper:.30,twist:.12,lean:-.03,seed:sd,cuts:7,flat:.72,at:[-.22,0,-.1]}));p.push(kaya({h:h*.70,r:.72*b,sides:5,taper:.32,twist:-.1,lean:.07,seed:sd+1,cuts:6,flat:.75,at:[.86*b,0,.18]}));p.push(kaya({h:h*.48,r:.62*b,sides:6,taper:.35,lean:-.08,seed:sd+2,cuts:6,flat:.8,at:[-1.05*b,0,.42]}))}
 const ana=p.length;const main=p[0].attributes.position;skMetinHalat(tur===2?mergeGeometries(p.map(g=>g.clone())).attributes.position:main,h*(tur===1?.50:.56)*(tur===2?.62:1),L,C);
 // dibinde kabaran toprak ve yatık taş levhalar
 for(let i=0;i<9;i++){const a=i*2.4+sd,D=r*(1.02+.42*((i*37)%10)/10),g=kaya({h:.34+.30*((i*53)%10)/10,r:.34+.20*((i*29)%10)/10,sides:4+i%3,taper:.45,seed:sd+i+9,cuts:5,nu:14,nv:9,flat:.7});g.rotateZ(.35*Math.sin(i*2.1));g.translate(Math.cos(a)*D,-.12,Math.sin(a)*D);p.push(g)}
 p.forEach((g,i)=>{const u=g.attributes.uv,n=u.count,k=new Float32Array(n).fill(i<ana?(i?0:1):-1);g.setAttribute('kM',new THREE.BufferAttribute(k,1))});
 const kagit=mergeGeometries(C),halat=mergeGeometries(L),out={body:mergeGeometries(p),halat,kagit,h,r};SK_MGEO.set(id,out);return out}
/* ---- malzeme: yosunlu kaya, önünde ve arkasında dikey oyma yazıt ---- */
let SK_HALAT_M=null,SK_KAGIT_M=null;
function skMetinMat(renk){const u={kDmg:{value:0},kFlash:{value:0},kTile:{value:kdKorTile()},kT:kdKorU.t};
 const m=new THREE.MeshStandardMaterial({map:tex('mossy_rock','diff',1,true),normalMap:tex('mossy_rock','nor',1),roughness:.92,metalness:0,color:0xffffff,emissive:new THREE.Color(renk),emissiveIntensity:1,envMapIntensity:.8});m.normalScale.set(1.3,1.3);
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float kM;varying float vM;varying vec3 kP,kQ;varying vec2 kUv;').replace('#include <begin_vertex>','#include <begin_vertex>\nkP=position;kQ=normal;kUv=uv;vM=kM;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vM;varying vec3 kP,kQ;varying vec2 kUv;uniform sampler2D kTile;uniform float kDmg,kFlash,kT;')
  .replace('#include <map_fragment>',`#include <map_fragment>
   vec3 kN2=normalize(kQ);float kYuz=smoothstep(.45,.72,abs(kN2.z)),kSag=sign(kN2.z);
   vec2 kG=vec2(kP.x*kSag/.62+.5,(kP.y-.55)/.52);float kSut=step(0.,kG.x)*step(kG.x,1.)*step(0.,kG.y)*step(kG.y,5.);
   float kHar=floor(kG.y);vec2 kY=vec2((kG.x*.8+.1+mod(kHar*3.+floor(kSag*.5+1.),4.))*.25,(fract(kG.y)*.9+.05+mod(kHar*5.+1.,6.))/6.);
   float kR=smoothstep(.30,.75,texture2D(kTile,kY).r)*kSut*kYuz*step(.5,vM);
   float kC1=texture2D(kTile,kUv*vec2(.31,.43)+.37).g,kW=.10*kDmg,kL=step(.01,kDmg)*(1.-smoothstep(kW*.25,kW+.001,kC1))*step(-.5,vM);
   {float kO=dot(diffuseColor.rgb,vec3(.33));diffuseColor.rgb=mix(vec3(kO)*vec3(1.18,1.20,1.25),diffuseColor.rgb,.28)*1.28;}
   float kUst=smoothstep(.35,.85,kN2.y);diffuseColor.rgb*=mix(vec3(.94,.90,.86),vec3(.74,.86,.50),kUst*.75);
   diffuseColor.rgb*=mix(1.,.62,smoothstep(.9,0.,kP.y))*(1.-.80*max(kR,kL));`)
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {float kS=.5+.5*sin(kT*1.4-kP.y*1.3);totalEmissiveRadiance=emissive*(kR*(.34+.42*kS+.9*kDmg)+kL*(.7+.5*kS))+mix(emissive,vec3(1.),.5)*kFlash*.16;}`)};
 m.customProgramCacheKey=()=>'sk-metin-1';m.userData.kor=u;return reg(m)}
{const old=buildStone;buildStone=function(c,type){if(!/^skm\d/.test(type||''))return old(c,type);
 const no=+type.split('_')[1],geo=skMetinGeo(no%3,c.lvl),g=new THREE.Group(),mat=skMetinMat(c.color),body=new THREE.Mesh(geo.body,mat);
 SK_HALAT_M??=(()=>{const t=canvasT(64,32,x=>{x.fillStyle='#b49458';x.fillRect(0,0,64,32);for(let i=0;i<40;i++){x.strokeStyle=['#d8bd80','#8a6c3a','#c7a968','#6f5630'][i%4];x.globalAlpha=.7;x.beginPath();x.moveTo((i*17)%64-10,(i*7)%32);x.lineTo((i*17)%64+18,(i*7)%32+6);x.stroke()}});t.repeat.set(60,1);return reg(new THREE.MeshStandardMaterial({map:t,color:0xa89a80,roughness:1}))})();
 SK_KAGIT_M??=reg(new THREE.MeshStandardMaterial({color:0xf3ece0,roughness:.95,side:THREE.DoubleSide,emissive:0x2a2824}));
 body.castShadow=body.receiveShadow=true;body.name='sk_metin';const h=new THREE.Mesh(geo.halat,SK_HALAT_M),k=new THREE.Mesh(geo.kagit,SK_KAGIT_M);h.castShadow=true;h.receiveShadow=true;body.add(h,k);const bos=new THREE.Object3D(),rune=new THREE.Mesh(new THREE.PlaneGeometry(.01,.01),new THREE.MeshBasicMaterial({transparent:true,opacity:0}));rune.visible=false;g.add(body,bos,rune);
 g.rotation.y=(no*1.7)%6.283;g.userData={cr:bos,rune,mat,mats:[mat],shape:'kor',body,skm:1,kagit:k,kor:mat.userData.kor,h:geo.h,r:geo.r,kdPickBounds:[-geo.r,0,-geo.r,geo.r,geo.h,geo.r]};return g}}
// Zemin: ışıklı halka ve gökyüzü ışını yok; yalnız kabaran, çatlamış toprak.
const SK_MZEMIN_FS=`varying vec2 vP;uniform sampler2D kTile;uniform vec3 c;uniform float kT,d,f;void main(){float r=length(vP)/6.4;if(r>1.)discard;vec3 A=texture2D(kTile,vP*.12+.2).rgb;float t=1.-smoothstep(.22,.70,r+(A.b-.5)*.40),w=.05+.09*d,L=(1.-smoothstep(w*.2,w,A.g))*(1.-smoothstep(.30,.60,r));
 vec3 k=mix(vec3(.105,.075,.050)*(.7+.6*A.b),vec3(.02),L*.85)+c*L*d*.55;gl_FragColor=vec4(k,max(t*.86,L*.8)*f);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
{const old=kdKorGround;kdKorGround=function(e,c){old(e,c);const u=e.obj.userData;if(!u.skm)return;const m=u.korGround.material;u.korGround.material=new THREE.ShaderMaterial({uniforms:m.uniforms,vertexShader:m.vertexShader,fragmentShader:SK_MZEMIN_FS,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});m.dispose();
 u.korGround.rotation.y=-e.obj.rotation.y;u.korBeam.scale.setScalar(.0001)}}
{const old=kdKorVisual;kdKorVisual=function(e,c,dt,dist){const u=e.obj.userData;if(u.skm){e.obj.visible=!e.dead&&dist<260||e.dead&&e.obj.visible;if(dist<60&&u.kagit)u.kagit.rotation.set(.012*Math.sin(now*1.7+e.x),0,.012*Math.cos(now*1.3+e.z))}old(e,c,dt,dist)}}
skStones=function(){skMetinYer();for(const m of SK_METIN){if(ents.some(e=>e.korKey===m.key))continue;const [ad,renk]=SK_METIN_AD[m.zn],G=SK_GRUP[m.zn].flat().filter(n=>skSv(n)>=m.lvl-1&&(SK_ROL[n]||1)<1.8),koru='sk_'+(G[(m.lvl+SK_METIN.indexOf(m))%Math.max(1,G.length)]||SK_GRUP[m.zn][0][0]);
  SEALDEF[m.key]={...SEALDEF.s2,name:ad,lvl:m.lvl};CFG.stones[m.key]={...CFG.stones.s2,name:ad,lvl:m.lvl,hp:skMetinHp(m.lvl),guard:koru,color:renk,respawn:180,count:1,gCount:3,waves:3,zx:m.x+SKO,zz:m.z,zr:0,skill:'Kor Dalgası',sDmg:m.lvl*3,sandik:m.zn,def:kdMobDef(m.lvl),exp:m.lvl*52,gold:m.lvl*20};
  const e=spawnStone(m.key);e.korKey=m.key;e.x=m.x+SKO;e.z=m.z;e.obj.position.set(e.x,gY(e.x,e.z),e.z);m.renk=renk;m.ent=e}
 for(const s of SK_STONES)s.pos=null};
window.__metin={sk:t=>SKILLS().findIndex(s=>s.t===t),ders:()=>{P.lvl=Math.max(P.lvl,12);kdEnsureSpec(P,true);return window.__spec()},vur(){const e=ents.filter(e=>KD_HYD_TIP.has(e.type)&&!e.dead&&!KD_HYD[KD_HYD_TIP.get(e.type)].yay).sort((a,b)=>d2(a)-d2(b))[0];const once=ents.filter(q=>q.state==='chase').length;P.x=e.x+2.2;P.z=e.z;P.y=gY(P.x,P.z);god=true;__fast(90,33);const yak=ents.filter(q=>q.state==='chase').length;hurtEnt(e,.01,'normal');__fast(60,33);return JSON.stringify([e.type,once,yak,ents.filter(q=>q.state==='chase').length])},yakin(){const o={};let v=0,y=0;for(const s of SK_SLOTS){const d=Math.hypot(s.pos[0]-P.x,s.pos[1]-P.z);if(d<118){y++;if(s.ent)v++;const t=KD_HYD_TIP.get(s.type);o[t+(KD_HYD_G.has(t)?'+':KD_HYD_BEKLE.has(t)?'~':'-')]=(o[t+(KD_HYD_G.has(t)?'+':KD_HYD_BEKLE.has(t)?'~':'-')]||0)+1}}return JSON.stringify([v,y,ents.filter(e=>KD_HYD_TIP.has(e.type)&&!e.dead&&d2(e)<45).length,o])},say:()=>[SK_METIN.length,SK_CAMPS.length,SK_SLOTS.length],git(i){const m=SK_METIN[i];if(!m)return 'yok';P.x=m.x+SKO+3.4;P.z=m.z+3.4;P.y=gY(P.x,P.z);face=Math.atan2(-1,-1);return JSON.stringify([m.key,m.zn,CFG.stones[m.key].guard,m.x|0,m.z|0])},kamp(i){const c=SK_CAMPS[i];P.x=c.x+SKO+7;P.z=c.z+7;P.y=gY(P.x,P.z);return JSON.stringify([c.id,c.acik,c.x|0,c.z|0,c.slots.map(s=>s.type)])},
 // boşluk ölçümü: yürünebilir açık noktaların en yakın slota uzaklığı
 bosluk(){let n=0,u=0,mx=0;const h=[0,0,0,0];for(let x=-720;x<=720;x+=16)for(let z=-720;z<=720;z+=16){if(!skClearAt(x,z,1)||Math.hypot(x,z-240)<215)continue;let d=1e9;for(const c of SK_CAMPS)d=Math.min(d,Math.hypot(c.x-x,c.z-z));n++;u+=d;mx=Math.max(mx,d);h[d<25?0:d<40?1:d<60?2:3]++}return JSON.stringify([n,(u/n).toFixed(1),mx|0,h])},
 // yürüyüş akıcılığı: her karede yer, hız ve klip değişimi
 akis(sn=20,uzak=60){const L=ents.filter(e=>KD_HYD_TIP.has(e.type)&&!e.dead&&d2(e)<uzak).map(e=>({e,x:e.x,z:e.z,yur:0,dur:0,gec:0,on:null,klip:'',kg:0,ms:0}));for(let i=0;i<sn*30;i++){__fast(1,33);for(const o of L){const e=o.e,s=Math.hypot(e.x-o.x,e.z-o.z)>.004,k=e.an.cur?.getClip().name;if(s)o.yur++;else o.dur++;if(o.on!==null&&s!==o.on)o.gec++;if(k!==o.klip){o.kg++;o.klip=k}if(!s&&/walk|run/.test(k))o.ms++;o.on=s;o.x=e.x;o.z=e.z}}const t=k=>L.reduce((a,o)=>a+o[k],0);return JSON.stringify({mob:L.length,yuruyen:t('yur'),duran:t('dur'),durKalk:t('gec'),klipDegisimi:t('kg'),yurumeKlibiyleDuran:t('ms')})}};
