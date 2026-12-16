# Yeni yapı: dondurulmuş temel (base_pre/base_post) + modüller + yamalar
import os, subprocess, sys, hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parent
os.chdir(ROOT)
pre=Path('base_pre.js').read_text(encoding='utf-8');post=Path('base_post.js').read_text(encoding='utf-8')
mods=['src/game_cls.js','src/game_world2.js','src/game_combat.js','src/game_menus.js','src/game_spec.js','src/game_hud.js','src/game_world3.js','src/game_city.js','src/game_city2.js','src/game_city3.js','src/game_audio.js','src/game_weapons.js','src/game_perf.js','src/game_admin.js','src/game_maps.js','src/game_fix.js']
s=pre+'\n'.join(Path(m).read_text(encoding='utf-8') for m in mods)+post
def rp(a,b,cnt=1):
    global s
    assert a in s,('EKSİK',a[:90]);s=s.replace(a,b,cnt)
rp("const inSafe=()=>","let inSafe=()=>");rp("const mountSoon=","let mountSoon=");rp("const ZONES=","let ZONES=")
rp("await buildVillage();mergeStatic();","await buildVillage();await buildWorld2();mergeStatic();")
rp("const VILLAGE={x:-70,z:30,r:56,h:5},","const V2={x:3000,z:-40,r:62,h:8},DG={x:40,z:262,r:30},VILLAGE={x:-70,z:30,r:100,h:5},")
rp(" const dv=Math.hypot(x-VILLAGE.x,z-VILLAGE.z);if(dv<VILLAGE.r+30)"," {const d2v=Math.hypot(x-V2.x,z-V2.z);if(d2v<V2.r+30){h=lerp(V2.h,h,sm((d2v-V2.r)/30))}const d2g=Math.hypot(x-DG.x,z-DG.z);if(d2g<DG.r+18){h=lerp(4,h,sm((d2g-DG.r-2)/16))}}\n const dv=Math.hypot(x-VILLAGE.x,z-VILLAGE.z);if(dv<VILLAGE.r+30)")
n=s.count("Math.hypot(x-VILLAGE.x,z-VILLAGE.z)<");s=s.replace("Math.hypot(x-VILLAGE.x,z-VILLAGE.z)<","dVil(x,z)<");print('dVil',n)
rp("const SIZE=640,","const dVil=(x,z)=>Math.min(Math.hypot(x-VILLAGE.x,z-VILLAGE.z),Math.hypot(x-V2.x,z-V2.z)*1.4,Math.hypot(x-DG.x,z-DG.z)*1.6);const SIZE=1400,")
rp("const M_=(kind==='boss'?BOSSMODEL[type]:MOBMODEL[type])==='wrok'&&WROK?WROK:MUT;","const mk_=kind==='boss'?BOSSMODEL[type]:MOBMODEL[type];const M_=mk_==='wrok'&&WROK?WROK:mk_==='zomb'&&ZOMB?ZOMB:MUT;")
rp("measureFit();WROK=await loadChar('warrok');","measureFit();WROK=await loadChar('warrok');try{ZOMB=await loadChar('zombie')}catch(e){console.warn('zombie',e)}")
rp("else if(me&&me.an.lock<=0&&Math.random()<.3)me.an.once('hit',1.3)}","else hitReact('mob')}")
rp("function die(){dead=true;deadT=4;","function die(){dead=true;deadT=4;clearMoveState();")
rp("const skLv=i=>","let skLv=i=>")
rp("if(crit){d*=2;","if(crit){d*=2+(S.critDmg||0)/100;")
rp("g.gain.value=v*.7;","g.gain.value=v*.7*VOL.sfx*VOL.master;")
rp("const k=1-e.hp/e.maxhp;u.crack=k;","const k=clamp(1-e.hp/e.maxhp,0,1);u.crack=k;")
rp("out.push({kind:'mat',id:'book'+RI(0,7),q:1});","out.push({kind:'mat',id:P.spec?bookId(RI(0,SKN-1)):'change',q:1});")
rp("d.kind==='mat'&&(MATDEF[d.id].book!==undefined||MATDEF[d.id].chest)","d.kind==='mat'&&MATDEF[d.id]&&(MATDEF[d.id].book!==undefined||MATDEF[d.id].chest)")
s=s.replace("MATDEF[d.id].n+(d.q>1","(MATDEF[d.id]||{n:d.id}).n+(d.q>1")
rp("if(drag.moved>5&&(drag.b===2||drag.b===0)){yaw-=dx*.006*P.ctl.sens;pitch=clamp(pitch+dy*.005*P.ctl.sens,.05,1.3)}","if(drag.moved>5&&(drag.b===2||drag.b===0)){MDX+=dx;MDY+=dy}")
rp("for(const c of COL){const dx=x-c.x,dz=z-c.z;if(dx*dx+dz*dz<c.r*c.r)return false}return true}","for(const c of COL){const dx=x-c.x,dz=z-c.z;if(c.hw!=null){const co=Math.cos(c.ry||0),si=Math.sin(c.ry||0);const lx=co*dx-si*dz,lz=si*dx+co*dz;if(Math.abs(lx)<c.hw&&Math.abs(lz)<c.hd)return false;continue}if(dx*dx+dz*dz<c.r*c.r)return false}return true}")
rp("const far=d>230;","const far=d>VISD;");rp("new InstLOD(lv,[90,330])","new InstLOD(lv,[55,280])")
rp("cascades:3,mode:'practical'","cascades:2,mode:'practical'");rp("new CSM({maxFar:420,","new CSM({maxFar:190,");rp("if(!PRESETS[qk])qk='high';let Q=PRESETS[qk];","let Q=PRESETS[qk]||PRESETS.medium;")
rp("w[5]=(1-sm((dv-24)/10))*2.6;","{const pl=1-sm((dv-82)/12);const pt=sm((fbm(x*.07+5,z*.07-2,2)-.53)/.07);w[2]+=pl*2.6*(1-pt*.9);w[0]+=pl*pt*2.2;w[1]*=1-pl;w[5]=0}")
rp("vec3 tAlb;","vec3 tAlb;\nvec3 kGrade(vec3 c,int i){float l=dot(c,vec3(.299,.587,.114));vec3 T=c;float a=0.;if(i==0){T=vec3(.28,.34,.18);a=.30;}else if(i==1){T=vec3(.24,.29,.15);a=.28;}else if(i==2){T=vec3(.46,.38,.26);a=.30;}else if(i==3){T=vec3(.29,.30,.30);a=.25;}else if(i==5){T=vec3(.25,.25,.24);a=.20;}else if(i==6){T=vec3(.40,.34,.26);a=.28;}return mix(c,T*(.45+l*1.6),a);}")
rp("texture(tD,vec3(u,float(i))).rgb;float hgt","texture(tD,vec3(u,float(i))).rgb;al[i]=kGrade(al[i],i);float hgt")
rp("float macro=texture(tD,vec3(vWp.xz*.011,0.)).g;tAlb*=mix(.82,1.12,macro);","float macro=texture(tD,vec3(vWp.xz*.011,0.)).g;tAlb*=mix(.9,1.08,macro);")
rp("SAFE={x:VILLAGE.x,z:VILLAGE.z,r:50}","SAFE={x:VILLAGE.x,z:VILLAGE.z,r:96}")
rp("makeChar(WAR,1.84,m=>{const k=m.clone();k.metalness=.4;k.roughness=.6;k.envMapIntensity=1;return reg(k)})","makeChar(npcModel(n),n.guard?1.86:1.74,m=>{const k=m.clone();k.metalness=.08;k.roughness=.72;return reg(k)})")
rp("try{ZOMB=await loadChar('zombie')}catch(e){console.warn('zombie',e)}","try{ZOMB=await loadChar('zombie')}catch(e){console.warn('zombie',e)}await loadNpcModels();")
rp("if(r>.7){const k=sm((r-.7)/.3);h+=k*(70+fbm(x*.02,z*.02)*90)}","if(r>.58){const k=sm((r-.58)/.42);const rg=1-Math.abs(fbm(x*.011+3,z*.011-7,4)*2-1);h+=k*(30+Math.pow(rg,1.4)*95+fbm(x*.02+9,z*.02,3)*40+fbm(x*.06,z*.06,3)*10)}")
rp(" // köy düzlüğü"," for(let q=0;q<4;q++){const a=Math.PI/4+q*Math.PI/2+(q%2?.15:-.1),mx=VILLAGE.x+Math.sin(a)*(168+q*8),mz=VILLAGE.z+Math.cos(a)*(168+q*8);const dm2=Math.hypot(x-mx,z-mz);if(dm2<42){const u=dm2/42;h+=Math.pow(1-u*u,2.2)*(30+q*5)*(.8+fbm(x*.06+q,z*.06,3)*.4)}}\n // köy düzlüğü")
rp("if(leaf){m.color.multiplyScalar(.72)}","if(leaf){m.color.multiplyScalar(.72)}if(leaf&&/Aspen/.test(preset))m.customProgramCacheKey=()=>'pinkleaf';")
rp("m.onBeforeCompile=sh=>{sh.uniforms.uT=tUni.uT;","m.onBeforeCompile=sh=>{sh.uniforms.uT=tUni.uT;if(leaf&&/Aspen/.test(preset))sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\\n{float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.5,.72)*(.3+l*2.4),.92);}');")
rp("cy=ty+dist*Math.sin(pitch);cy=Math.max(cy,gY(cx,cz)+1.2);","cy=ty+dist*Math.sin(pitch);{const kf=camFit(tx,ty,tz,cx,cy,cz);cx=tx+(cx-tx)*kf;cy=ty+(cy-ty)*kf;cz=tz+(cz-tz)*kf}cy=Math.max(cy,gY(cx,cz)+1.2);")
rp("const seg=Q.tex>1?400:320;","const seg=Q.tex>1?600:500;")
rp("for(const [z0,z1,yf] of [[-320,FALL_Z-1,19.2],[FALL_Z+5,320,1.4]])","for(const [z0,z1,yf] of [[-HALF,FALL_Z-1,19.2],[FALL_Z+5,HALF,1.4]])")
rp("for(let z=-320;z<=320;z+=20){const x=90+(riverX(z)-P.x)*sc,y=90+(z-P.z)*sc;z===-320?","for(let z=-700;z<=700;z+=20){const x=90+(riverX(z)-P.x)*sc,y=90+(z-P.z)*sc;z===-700?")
rp("const N=Math.round(420*Q.treeMul);","const N=Math.round(1500*Q.treeMul);")
rp(" // savaş alanında kuru ağaçlar"," try{for(const [x,z,k] of villageTreeSpots()){const y=H(x,z);groups[k].add(M4(x,y-.3,z,RS(0,6.28),RS(.75,1.05)));placed++}}catch(e){console.warn(e)}\n // savaş alanında kuru ağaçlar")
rp(" // yollar hafif gömülü"," h=bridgeRamp(x,z,h);{const dv2=Math.hypot(x-V2.x,z-V2.z);if(dv2<V2.r+260){h+=sm((dv2-V2.r-38)/30)*(1-sm((dv2-V2.r-170)/80))*(85+fbm(x*.025,z*.025,3)*40)}}\n // yollar hafif gömülü")
rp("const d=Math.min(scr(e.x,H(e.x,e.z)+hy,e.z),scr(e.x,H(e.x,e.z)+hy*.4,e.z))-(e.kind==='boss'?34:e.kind==='stone'?22:6*s);","const d=Math.min(scr(e.x,H(e.x,e.z)+hy,e.z),scr(e.x,H(e.x,e.z)+hy*.4,e.z))-(e.kind==='boss'?12:e.kind==='stone'?10:4*s);")
rp("if(e.slT<=0){e.slT=c.slamCd*em;","if(e.slT<=0&&d<c.slamR+6){e.slT=c.slamCd*em;")
rp("else if(e.chT<=0&&d>7){","else if(e.chT<=0&&d>7&&d<22){")
rp("if(d<24&&canBeHit()){e.state='chase';","if(d<18&&canBeHit()){e.state='chase';")
rp(" {const gy=H(GATE.x-2,GATE.z);const sh=new THREE.Shape();sh.moveTo(-6,0);sh.lineTo(6,0);sh.lineTo(6,7.5);sh.quadraticCurveTo(0,11.5,-6,7.5);sh.lineTo(-6,0);const hole=new THREE.Path();hole.moveTo(-2.6,-.1);hole.lineTo(2.6,-.1);hole.lineTo(2.6,4.6);hole.quadraticCurveTo(0,7.2,-2.6,4.6);hole.lineTo(-2.6,-.1);sh.holes.push(hole);\n  const g=new THREE.ExtrudeGeometry(sh,{depth:2.4,bevelEnabled:true,bevelSize:.12,bevelThickness:.12,curveSegments:20});const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/2.4,uv.getY(i)/2.4);\n  const a=new THREE.Mesh(g,reg(MAT.stone));a.position.set(GATE.x-1.2,gy-.1,GATE.z);a.rotation.y=-Math.PI/2;a.castShadow=a.receiveShadow=true;scene.add(a);\n  door.add(M4(GATE.x-1.6,gy,GATE.z,-Math.PI/2,.82))}",'')
rp(" for(const [x,z] of [[GATE.x-8,GATE.z-7],[GATE.x-8,GATE.z+7]]){const l=new THREE.PointLight(0xff8a3a,12,18,2);l.position.set(x,H(x,z)+3.2,z);scene.add(l);FIRES.push(l);EMB.push(new THREE.Vector3(x,H(x,z)+2.6,z))}",'')
rp(" const dm=Math.hypot(x-250,z+40);h+=Math.max(0,1-dm/150)**1.6*55*(0.6+fbm(x*.03,z*.03)*.8);",' const dm=Math.hypot(x-250,z+40);h+=Math.max(0,1-dm/150)**1.6*55*(0.6+fbm(x*.03,z*.03)*.8)*(1-sm((z-FALL_Z+10)/40));')
rp("const dg=Math.hypot(x-GATE.x+14,z-GATE.z);if(dg<22){h=lerp(13,h,sm((dg-10)/12))}",'')
rp("if(d>P.ctl.follow+20){cancelCmd();log('Hedef çok uzaklaştı.','#b9a98a');return false}","if(d>Math.min(P.ctl.follow,24)+6){cancelCmd();setTarget(null);log('Hedef çok uzaklaştı.','#b9a98a');return false}")
rp("const rocks=await Promise.all(['rock_moss_set_01','rock_moss_set_02','boulder_01','rock_face_01'].map(id=>modelLOD(id,[55,200])));","const rocks=await Promise.all(['rock_moss_set_01','rock_moss_set_02','boulder_01'].map(id=>modelLOD(id,[55,200])));")
rp("const g=rocks[Math.floor(rnd()*4)];g.add(M4(x,y-.4,z,RS(0,6.28),RS(.8,2.8)))}","const g=rocks[Math.floor(rnd()*3)];const sc=RS(.8,2.4);g.add(M4(x,rockY(g,x,z,sc),z,RS(0,6.28),sc))}")
rp("const g=rocks[Math.floor(rnd()*3)];g.add(M4(x,H(x,z)-.3,z,RS(0,6),RS(.7,1.8)))","const g=rocks[Math.floor(rnd()*3)];const sc=RS(.7,1.8);g.add(M4(x,rockY(g,x,z,sc),z,RS(0,6),sc))")
rp("const later=(t,fn)=>hitQ.push({t,fn});","let later=(t,fn)=>hitQ.push({t,fn});")
rp("1-4 yetenek · Q iksir","1-7 yetenek · Q iksir")
rp("Math.abs(P.x)>HALF||Math.abs(P.z)>HALF){P.x=SPAWN.x;","(Math.abs(P.x)>HALF||Math.abs(P.z)>HALF)){P.x=SPAWN.x;")
# Keep browser asset caches in sync with each published game version.
release=hashlib.sha256((os.environ.get('GITHUB_SHA','')+s).encode('utf-8')).hexdigest()[:16]
cache='kut-assets-'+release
rp("caches.open('kut-assets-v2')",f"caches.open('{cache}')")
rp("caches.delete('kut-assets-v1')",f"caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('kut-assets-')&&k!=='{cache}').map(k=>caches.delete(k)))).catch(()=>{{}})")
Path('src/main.js').write_text(s,encoding='utf-8')
if '--check-source' in sys.argv:
    print('Source assembly OK');sys.exit(0)
Path('out').mkdir(exist_ok=True)
# Invoke the JS CLI via Node on both Windows and Linux (no platform-specific .bin wrapper).
subprocess.run(['node','-e',"require('esbuild').buildSync({entryPoints:['src/main.js'],bundle:true,format:'iife',minify:true,target:'es2020',outfile:'out/game.js'})"],check=True)
shell=Path('shell.html')
if shell.exists():
    sh=shell.read_text(encoding='utf-8')
else:
    # Recover the original UI from the shipped game if the handoff omitted shell.html.
    published=ROOT.parent/'oyun'/'index.html'
    sh=published.read_text(encoding='utf-8')
    marker='<link rel="stylesheet" href="ui.css">'
    if sh.count(marker)!=1:raise RuntimeError('Game HTML shell marker is missing or ambiguous')
    sh=sh.split(marker,1)[0]
# The bundle already includes Three.js; remove the old unused external r128 script.
sh=sh.replace('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>','')
b=Path('out/game.js').read_text(encoding='utf-8').replace('</script','<\\\\/script')
out=Path('out/index.html')
out.write_text(sh+'\n<link rel="stylesheet" href="ui.css">\n<script>'+b+'</script>\n</body>\n</html>\n',encoding='utf-8')
if '--publish' in sys.argv:
    target=ROOT.parent/'oyun'/'index.html'
    tmp=target.with_suffix('.html.tmp')
    tmp.write_bytes(out.read_bytes())
    tmp.replace(target)
print('Build OK',len(b))
