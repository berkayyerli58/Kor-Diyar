/* =================== KUMHİSAR 7 — hazır modellerle yenileme + örümcek bölgeleri + seviye ilerlemesi ===================
   Palmiyeler, mangallar, kayalar, pazar tezgâhları, Horus tapınağı, Mısır harabeleri (Sketchfab CC-BY) ve
   7 örümcek türü (ikisi farklı modelli elit/boss). Bölgeler şehirden uzaklaştıkça güçlenir: 15 → 30. */
const KM7={};
{const _gd=groundDisc;groundDisc=function(cx,cz,r,m,...a){if(Math.hypot(cx-KH.x,cz-KH.z)<2)kVary(m,cx,cz,r);return _gd(cx,cz,r,m,...a)}}
async function kPre7(){const L=['pl_coconut','pl_date','pr_brazier2','rk_arch','rk_cliff','rk_sandstone','pr_stall','pr_stall2'];
 await Promise.all(L.map(async id=>{try{KM7[id]=await modelLOD(id,id.startsWith('rk')?[90,420]:id.startsWith('pl')?[70,320]:[50,180])}catch(e){console.warn('lod',id,e)}}));
 for(const id of ['ar_horus','ar_eg_ruins1','ar_eg_ruins3']){try{KM7[id]=await loadModel(id)}catch(e){console.warn(id,e)}}
 for(const g of Object.values(KM7))if(g&&g.levels)for(const lv of g.levels)for(const p of lv)if(p.mat){p.mat.metalness=Math.min(p.mat.metalness||0,.1);p.mat.roughness=Math.max(p.mat.roughness??.8,.7)}}
// ---------- palmiyeler: gerçek hindistan cevizi ve hurma ağaçları, farklı boy ve açılar ----------
{const _pg=palmGroup;let n=0;palmGroup=function(){if(!KM7.pl_coconut||!KM7.pl_date)return _pg();return{add(m){const p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();m.decompose(p,q,s);
  const k=(n++)%3===0?KM7.pl_coconut:KM7.pl_date;const sc=s.x*(.75+((n*37)%10)/16);k.add(M4(p.x,p.y-.1,p.z,(n*2.39)%6.28,sc,((n*13)%7-3)*.015,((n*7)%5-2)*.02))},finalize(){KM7.pl_coconut.finalize();KM7.pl_date.finalize()},radius:8}}}
// ---------- eski turuncu yarım küreli direkler ve kazanlar kaldırılır, yerine gerçek mangallar ----------
function kSwapFires(){const D=dMats();const rm=[];scene.traverse(o=>{if(o.isMesh&&o.material===D.fire){const g=o.parent;if(g&&g!==scene&&g.parent===scene){const v=new THREE.Vector3();o.getWorldPosition(v);if(!inKH(v.x,v.z))return;const bb=new THREE.Box3().setFromObject(g);const sz=bb.getSize(new THREE.Vector3());
   if(Math.max(sz.x,sz.z)<3.5&&sz.y<6)rm.push([g,v,bb.min.y])}}});
 const B=KM7.pr_brazier2;for(const [g,v,y0] of rm){scene.remove(g);if(B){B.add(M4(v.x,y0,v.z,Math.random()*6,1.25));const mk=new THREE.Mesh(new THREE.SphereGeometry(.3,6,4),D.fire);mk.visible=false;mk.position.set(v.x,y0+2.05,v.z);scene.add(mk)}COL.push({x:v.x,z:v.z,r:.6})}
 if(B)B.finalize();return rm.length}
// ---------- şelale: yarı saydam akış, köpük ve buhar ----------
function kFalls(){const [fx,fz]=KL(-112,15);for(const t of FALLS){t.repeat.set(1,2)}scene.traverse(o=>{if(o.isMesh&&o.material&&o.material.map&&FALLS.includes(o.material.map)){o.material.transparent=true;o.material.opacity=.62;o.material.color&&o.material.color.set(0xd8f2f0);o.material.depthWrite=false}});KD.fallAt=[fx,fz]}
{const _u=update;let t=0;update=function(dt){_u(dt);if(!KD.fallAt||!inKH(P.x,P.z))return;t-=dt;if(t>0)return;t=.12;const [x,z]=KD.fallAt;if(Math.hypot(P.x-x,P.z-z)>80)return;kPuff(x+3+R(-1,1),KH.wy+.4,z+R(-4,4),1.6,1.6,R(.2,.8),.7,R(-.3,.3),.35)}}
// ---------- meydan taşında tekrar kırma: büyük ölçekli ton farkı ve kenarlarda kum ----------
function kVary(m,cx,cz,r){if(!m||m.userData.kv)return;m.userData.kv=1;const prev=m.onBeforeCompile;m.onBeforeCompile=(sh,rr)=>{if(prev)prev(sh,rr);
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 kWp2;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nkWp2=(modelMatrix*vec4(transformed,1.)).xyz;');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 kWp2;\nfloat kh2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}float kn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(kh2(i),kh2(i+vec2(1,0)),f.x),mix(kh2(i+vec2(0,1)),kh2(i+vec2(1,1)),f.x),f.y);}')
  .replace('#include <map_fragment>',`#include <map_fragment>
  float a=kn2(kWp2.xz*.08)*.6+kn2(kWp2.xz*.3)*.4;diffuseColor.rgb*=mix(.78,1.08,a);
  float e=smoothstep(${(r*.6).toFixed(1)},${r.toFixed(1)},length(kWp2.xz-vec2(${cx.toFixed(1)},${cz.toFixed(1)})))+smoothstep(.62,.85,kn2(kWp2.xz*.12+7.))*.6;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.68,.48),clamp(e,0.,1.)*.65);`)};
 const pk=m.customProgramCacheKey?m.customProgramCacheKey.bind(m):null;m.customProgramCacheKey=()=>(pk?pk():'')+'kvary';m.needsUpdate=true}
// ---------- bölgeler ve seviye ilerlemesi ----------
const KZONE=[{n:'Çöl Giriş Ovası',x:0,z:300,r:130},{n:'Örümcek Vadisi',x:260,z:430,r:130},{n:'Örümcek Yuvaları',x:-130,z:540,r:110},{n:'Akrep Kanyonu',x:470,z:110,r:170},
 {n:'Yılan Geçidi',x:-470,z:0,r:170},{n:'Lanetli Harabeler',x:-320,z:-350,r:150},{n:'Kum Devleri Ovası',x:-400,z:400,r:140},{n:'Firavun Vadisi',x:230,z:-260,r:170}];
{const _zn=zoneName;zoneName=function(){if(inKH(P.x,P.z)&&Math.hypot(P.x-KH.x,P.z-KH.z)>185){const lx=P.x-KH.x,lz=P.z-KH.z;let b=null,bd=1e9;for(const r of KZONE){const d=Math.hypot(lx-r.x,lz-r.z)/r.r;if(d<1&&d<bd){bd=d;b=r}}if(b)return b.n}return _zn()}}
// örümcek türleri
Object.assign(DMON,{
 colorumcek:{n:'Çöl Örümceği',lvl:15,kind:'glb',m:[.95,1,.9,1],spd:7,size:1.25,z:[0,300,120],cnt:12,v:'bug',mat:'akrep_zehri',sk:'Isırık'},
 zehirliorumcek:{n:'Zehirli Örümcek',lvl:17,kind:'glb',m:[1,1.15,.95,1.05],spd:7.5,size:1.1,z:[60,330,90],cnt:10,v:'bug',mat:'akrep_zehri',sk:'Zehirli Isırık',poison:1,proj:0x7ac840},
 kumorumcek:{n:'Kum Örümceği',lvl:18,kind:'glb',m:[1.1,1.1,1.05,1.05],spd:7,size:1.5,z:[240,400,100],cnt:10,v:'bug',mat:'kum_kristali',sk:'Ani Atılış'},
 zirhliorumcek:{n:'Zırhlı Örümcek',lvl:20,kind:'glb',m:[1.35,1.05,1.6,1.15],spd:5.5,size:2.1,z:[300,470,90],cnt:9,v:'stone',mat:'kadim_tas',sk:'Ezici Bacak'},
 devorumcek:{n:'Dev Çöl Örümceği',lvl:22,kind:'glb',m:[1.6,1.2,1.3,1.3],spd:6,size:3,z:[-130,520,90],cnt:7,v:'boss',mat:'akrep_zehri',sk:'Ağ Fırlatma',poison:1,proj:0xe8e8d8},
 orumcekmuhafiz:{n:'Örümcek Muhafızı',lvl:22,kind:'glb',m:[2.2,1.35,1.6,1.8],spd:5.5,size:1.7,z:[-170,560,60],cnt:4,v:'boss',mat:'altin_muhur',sk:'Çoklu Saldırı',elite:1}});
DBOSS.orumcekkralice={n:'Örümcek Kraliçesi',lvl:24,kind:'glb',size:2.6,at:[-120,600],hp:22000,atk:100,def:22,spd:5.5,exp:8500,gold:5000,summon:'colorumcek',sumCount:5,sp:'cloud',v:'boss'};
Object.assign(KGLB,{colorumcek:{m:'spider2',h:.55,tint:0xd8b080},zehirliorumcek:{m:'spider2',h:.45,tint:0x5a4a30,mul:[.55,.62,.4]},kumorumcek:{m:'goliath',h:.45,tint:0xe8c890,mul:[1.6,1.35,1]},
 zirhliorumcek:{m:'goliath',h:.5,tint:0x6a5040,rock:1},devorumcek:{m:'spider2',h:.6,tint:0x8a6a48},orumcekmuhafiz:{m:'queen_pale',h:1.1,tint:0xd8c8a8}});
KGLBB.orumcekkralice={m:'queen_fire',h:1.3,tint:0xffffff};
delete KMODF.spider;Object.assign(KMODF,{spider2:'mon_spider2',goliath:'mon_goliath',queen_pale:'mon_queen_pale',queen_fire:'mon_queen_fire'});
// bölge/seviye yeniden düzeni (şehirden uzaklaştıkça güçlenir)
const KREZ={cakal:[15,[-90,330,90]],kumtilki:[15,[90,270,90]],haydut:[17,[330,360,70]],kertenkele:[18,[180,480,90]],
 zakrep:[22,[470,60,110]],devbocek:[23,[420,200,90]],zirhliakrep:[24,[520,130,100]],kumyilan:[24,[-470,160,90]],engerek:[25,[-470,40,90]],yagmaci:[25,[-430,-140,80]],kobra:[26,[-480,-60,80]],
 iskelet:[26,[-360,-380,90]],mumya:[27,[-290,-300,80]],solucan:[27,[-330,480,100]],golem:[28,[-430,400,110]],anubis:[28,[170,-330,80]],tmuhafiz:[29,[260,-170,70]],iblis:[30,[400,-260,80]]};
const KREZB={skarath:[24,[490,150]],nefara:[26,[-470,-90]],ghorak:[29,[-420,440]],anubhar:[30,[120,-370]]};
for(const [k,d] of Object.entries(DMON)){const z=KREZ[k];if(z){d.lvl=z[0];d.z=z[1]}if(!DEF.monsters[k]||z||!CFG.monsters[k]){const st=kStat(d.lvl,d.m);const [zx,zz]=KC(d.z[0],d.z[1]);
  const def={name:d.n,model:'proc',lvl:d.lvl,...st,spd:d.spd,size:d.size,aggro:d.elite?16:13,count:d.cnt,zx,zz,zr:d.z[2],skill:d.sk,sMult:2.1,sCd:7,color:'#b08a58',shape:'q'};DEF.monsters[k]=def;
  CFG.monsters[k]=Object.assign({},def,CFG.monsters[k]&&CFG.monsters[k].lvl===d.lvl&&!z?CFG.monsters[k]:{});ZMAT[k]=d.mat}}
for(const [k,[lv,at]] of Object.entries(KREZB)){const d=DBOSS[k];d.lvl=lv;d.at=at;}
for(const [k,d] of Object.entries(DBOSS)){const at=d.at?KC(d.at[0],d.at[1]):[KT.x,KT.z+KT.bossZ];const hp=k in KREZB?Math.round(d.hp*(1+(d.lvl-20)*.06)):d.hp;
 const def={name:d.n,model:'proc',lvl:d.lvl,hp,atk:Math.round(d.atk*(1+(d.lvl-20)*.03)),def:d.def,spd:d.spd,exp:Math.round(d.exp*(1+(d.lvl-20)*.08)),gold:d.gold,size:d.size,x:at[0],z:at[1],respawn:k==='amonkar'?600:180,slamDmg:Math.round(d.atk*1.8),slamR:7+d.size,slamCd:9,chargeDmg:Math.round(d.atk*1.4),chargeCd:12,summon:d.summon,sumCount:d.sumCount,enrage:25,color:'#c08040'};
 DEF.bosses[k]=def;CFG.bosses[k]=Object.assign({},def,CFG.bosses[k]&&CFG.bosses[k].lvl===d.lvl?{respawn:CFG.bosses[k].respawn}:{})}
LOOT_DEF.chests.orumcekkralice=LOOT_DEF.chests.nefara;CFG.loot.chests.orumcekkralice=CFG.loot.chests.orumcekkralice||clone(LOOT_DEF.chests.nefara);MATDEF.chest_orumcekkralice={n:'Örümcek Kraliçesi Sandığı',c:'#ff9a5a',d:'Örümcek Kraliçesi\'nden düşer.',chest:'orumcekkralice'};
// mühürler: Kum Mührü örümcek vadisine, Güneş Mührü yılan geçidine
{const m=(k,lx,lz)=>{const [zx,zz]=KC(lx,lz);CFG.stones[k].zx=zx;CFG.stones[k].zz=zz;DEF.stones[k].zx=zx;DEF.stones[k].zz=zz};m('s_kum',250,450);m('s_gunes',-460,80);CFG.stones.s_kum.guard='kumorumcek';DEF.stones.s_kum.guard='kumorumcek'}
// mühür gövdeleri: gerçek aşınmış kum taşı kaya modeli
{const _b=SEALB.s_kum,_g=SEALB.s_gunes;const rockBody=(id,h,tint,em,emc)=>{const g=KM7[id];if(!g||!g.levels)return null;const grp=new THREE.Group();for(const p of g.levels[0]){const mt=p.mat.clone();mt.color=new THREE.Color(tint);mt.emissive=new THREE.Color(emc);mt.emissiveMap=ktex(em);mt.emissiveIntensity=.9;reg(mt);const ms=new THREE.Mesh(p.geo,mt);ms.applyMatrix4(p.local);ms.castShadow=ms.receiveShadow=true;grp.add(ms)}const bb=new THREE.Box3().setFromObject(grp);grp.scale.setScalar(h/(bb.max.y-bb.min.y));return grp};
 SEALB.s_kum=c=>{const g=_b(c);const rb=rockBody('rk_sandstone',6,0xf0d8b0,'glyph',0xffb030);if(rb){g.children[0].visible=false;g.children[1].visible=false;g.add(rb);const mats=[];rb.traverse(o=>o.isMesh&&mats.push(o.material));g.userData.mat=mats[0];g.userData.mats=mats}return g};
 SEALB.s_gunes=c=>{const g=_g(c);const rb=rockBody('rk_cliff',4.6,0xc88a60,'cracks',0xff6010);if(rb){g.children[0].visible=false;g.add(rb);const mats=[];rb.traverse(o=>o.isMesh&&mats.push(o.material));g.userData.mat=mats[0];g.userData.mats=mats}return g}}
// ---------- yerleşim ----------
function kPlaceStatic(id,lx,lz,ry,o){const g=KM7[id];if(!g)return null;return kPlaceM(g,lx,lz,ry,o)}
function buildDesert7(){let sd=99;const rr=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 // gerçek kum taşı kayalar: kanyonlar, vadi kenarları, örümcek bölgeleri
 const RK=[['rk_cliff',1],['rk_sandstone',1],['rk_arch',.25]];const put=(lx,lz,s)=>{const [x,z]=KL(lx,lz);if(Math.hypot(lx,lz)<195||pathDist(x,z)<9||!walkable(x,z))return;const [id]=RK[rr()<.45?0:rr()<.8?1:2];const g=KM7[id];if(!g)return;const sc=s*(.6+rr()*.9);g.add(M4(x,H(x,z)-.6*sc,z,rr()*6.28,sc));COL.push({x,z,r:Math.max(1.5,sc*g.size.x*.32)})};
 for(let i=0;i<40;i++){const a=rr()*6.28;put(-130+Math.cos(a)*(40+rr()*70),540+Math.sin(a)*(40+rr()*60),1.2)}
 for(let i=0;i<30;i++){const a=rr()*6.28;put(260+Math.cos(a)*(30+rr()*110),430+Math.sin(a)*(30+rr()*110),1)}
 for(let i=0;i<30;i++){const lz=-240+rr()*480;put(kCanyonX(lz)+(rr()<.5?-1:1)*(36+rr()*20),lz,1.4)}
 for(let i=0;i<26;i++){const a=rr()*6.28;put(470+Math.cos(a)*(120+rr()*30),110+Math.sin(a)*(120+rr()*30),1.3)}
 for(let i=0;i<60;i++){const a=rr()*6.28,d=220+rr()*400;put(Math.cos(a)*d,Math.sin(a)*d,.9)}
 for(const k of ['rk_cliff','rk_sandstone','rk_arch'])KM7[k]&&KM7[k].finalize();
 // örümcek yuvaları: ağlar ve yumurta keseleri
 const web=reg(new THREE.MeshStandardMaterial({map:kcv(256,256,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle='rgba(240,240,230,.75)';x.lineWidth=1.2;for(let i=0;i<12;i++){const a=i/12*6.283;x.beginPath();x.moveTo(w/2,h/2);x.lineTo(w/2+Math.cos(a)*w/2,h/2+Math.sin(a)*h/2);x.stroke()}for(let r=10;r<w/2;r+=11){x.beginPath();for(let i=0;i<=12;i++){const a=i/12*6.283;const px=w/2+Math.cos(a)*r,py=h/2+Math.sin(a)*r;i?x.lineTo(px,py):x.moveTo(px,py)}x.stroke()}},true),transparent:true,side:THREE.DoubleSide,depthWrite:false,roughness:.9}));
 const egg=reg(new THREE.MeshStandardMaterial({color:0xe8dcc0,roughness:.55,map:ktex('bone')}));
 for(let i=0;i<22;i++){const a=rr()*6.28,d=20+rr()*80;const [x,z]=KL(-130+Math.cos(a)*d,540+Math.sin(a)*d);const w=new THREE.Mesh(new THREE.PlaneGeometry(6+rr()*6,5+rr()*4),web);w.position.set(x,H(x,z)+2.6,z);w.rotation.y=rr()*3;w.rotation.x=(rr()-.5)*.6;scene.add(w)}
 for(let i=0;i<18;i++){const a=rr()*6.28,d=10+rr()*70;const [x,z]=KL(-130+Math.cos(a)*d,540+Math.sin(a)*d);const n=3+(i%4);for(let k=0;k<n;k++){const e=new THREE.Mesh(new THREE.SphereGeometry(.55,12,10),egg);e.scale.set(1,1.35,1);e.position.set(x+R(-1.2,1.2),H(x,z)+.5,z+R(-1.2,1.2));e.castShadow=true;scene.add(e)}COL.push({x,z,r:1.6})}
 // Horus tapınağı (Firavun Vadisi) ve Mısır harabeleri
 if(KM7.ar_horus)kPlaceM(KM7.ar_horus,250,-200,Math.atan2(-250,200),{w:70,cs:.85});
 if(KM7.ar_eg_ruins1){kPlaceM(KM7.ar_eg_ruins1,-300,-330,.5,{w:30,cs:.7});kPlaceM(KM7.ar_eg_ruins1,-120,500,2.1,{w:26,cs:.7})}
 if(KM7.ar_eg_ruins3){kPlaceM(KM7.ar_eg_ruins3,-380,-300,1.4,{w:22,cs:.7});kPlaceM(KM7.ar_eg_ruins3,300,460,3.6,{w:20,cs:.7});kPlaceM(KM7.ar_eg_ruins3,100,-400,.2,{w:24,cs:.7})}
 // pazar: gerçek tezgâhlar ve arabalar (doğu pazar sırası, yürüyüş yolunu kapatmadan)
 const S1=KM7.pr_stall,S2=KM7.pr_stall2;for(let i=0;i<6;i++){const [x,z]=KL(40+i*7.5,84);const g=i%2?S1:S2;if(g){g.add(M4(x,H(x,z),z,Math.PI,1));COL.push({x,z,hw:1.8,hd:1.4,ry:0})}}S1&&S1.finalize();S2&&S2.finalize();
 if(KM7.pr_market){kPlaceM(KM7.pr_market,92,40,-1.2,{w:11,cs:.7})}
}
{const _bw=buildWorld2;buildWorld2=async function(){try{await kPre7()}catch(e){console.warn(e)}await _bw();try{console.log('fires swapped',kSwapFires());kFalls();buildDesert7()}catch(e){console.warn('d7',e)}}}
window.__k7=()=>JSON.stringify(Object.fromEntries(Object.entries(KM7).map(([k,g])=>[k,g&&g.items?g.items.length:!!g])));

// ── Kum Solucanı oyundan tamamen kaldırıldı ──
{for(const o of [DMON,DEF.monsters,CFG.monsters,KREZ,ZMAT,KGLB])if(o)delete o.solucan;delete KMODF.sandworm}
