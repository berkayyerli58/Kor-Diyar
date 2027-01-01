# Yeni yapı: dondurulmuş temel (base_pre/base_post) + modüller + yamalar
import subprocess,sys,os,re
os.makedirs("out",exist_ok=True)
pre=open('base_pre.js').read().replace('/* DENGE_VERI */',open('src/denge_veri.js').read()).replace('/* YELKOR_TERRAIN */',open('src/yelkor_terrain.js').read()).replace('/* NAVIGATION_MODULE */',open('src/navigation.js').read()).replace('/* GFX_OPTIONS */',open('src/gfx_options.js').read());post=open('base_post.js').read()
mods=['src/game_model_pipeline.js','src/game_weapon_rig.js','src/game_mount_rig.js','src/game_secondary_motion.js','src/game_iron_sword.js','src/game_assassin_pose.js','src/game_mage_pose.js','src/game_ay_hareket.js','src/game_fan.js','src/game_cls.js','src/game_world2.js','src/game_combat.js','src/game_chat.js','src/game_menus.js','src/game_skill_vfx.js','src/game_magic.js','src/game_spec.js','src/game_hit_fx.js','src/game_flow.js','src/game_kilic.js','src/game_kara.js','src/game_devkiran.js','src/game_hud.js','src/game_interface.js','src/game_kure.js','src/game_world3.js','src/game_city.js','src/game_city2.js','src/game_city3.js','src/game_audio.js','src/game_weapons.js','src/game_bow.js','src/game_perf.js','src/game_admin.js','src/game_maps.js','src/game_fix.js','src/game_gfx.js','src/kostum_veri.js','src/game_items.js','src/game_armor.js','src/game_beast_moves.js','src/game_beast_rig.js','src/game_meshy_animals.js','src/game_wings.js','src/game_gear.js','src/game_yelkor.js','src/game_yelkor_life.js','src/game_gok.js','src/game_hd.js','src/game_yelkor_atlas.js','src/game_yelkor_starter.js','src/game_kor.js','src/game_npc_identity.js','src/game_model_lab.js']
mods+=['src/sakura_'+m+'.js' for m in ('layout','kit','build','gfx','world','town','kamp')]+['src/game_sakura.js','src/game_net.js','src/game_rank_glow.js','src/game_forge_glow.js','src/game_gear_stars.js','src/game_vurus.js','src/game_ninja.js','src/game_ninja_sanat.js','src/game_ninja_poz.js','src/game_temas.js','src/game_coop.js','src/game_rights.js','src/game_say.js','src/game_duel.js','src/game_social.js','src/game_steady.js','src/game_guard.js','src/game_pet.js','src/game_rpg.js','src/game_event.js','src/game_spider_rig.js','src/zindan_kit.js','src/zindan_yapi.js','src/game_zindan.js','src/zindan_savas.js','src/game_ses.js','src/game_pencere.js','src/game_tasi.js','src/game_pelerin.js','src/game_sarsinti.js','src/game_binek.js','src/game_haydut.js','src/ozel_denge.js','src/game_efsun.js','src/sakura_metin.js','src/balik_veri.js','src/balik_olta.js','src/game_balik.js','src/balik_npc.js','src/balik_panel.js','src/game_ozel.js','src/ayaz_layout.js','src/ayaz_world.js','src/ayaz_kit.js','src/ayaz_town.js','src/game_ayaz.js','src/ayaz_mob.js','src/ayaz_panel.js','src/game_tas.js','src/game_bekle.js','src/game_flora.js','src/game_hesap.js','src/game_hazirla.js','src/game_gorunum.js','src/game_pvp.js','src/game_secim.js','src/game_savasci.js','src/game_karabuyu.js','src/game_ninja_set.js','src/game_cift_el.js','src/game_zihin.js','src/game_binek_savas.js']
mods+=['src/game_bazaar.js','src/game_ay.js','src/game_ay_fx.js','src/game_ay_iz.js','src/game_bs_ruh.js','src/game_bs_dehset.js','src/game_ay_el.js','src/game_bs_hareket.js','src/game_bs.js','src/game_bs_fx.js']
mods+=['src/game_isilti_veri.js','src/game_envanter.js','src/game_su.js','src/game_orman.js','src/game_safak.js','src/game_doga_son.js','src/kule_veri.js','src/game_ganimet.js','src/game_denge_panel.js','src/game_ufuk.js','src/game_baslangic.js','src/game_at.js','src/game_canlilik.js','src/game_lonca.js','src/game_gorev.js','src/game_sahne.js','src/game_arayuz.js','src/game_sesli.js','src/game_depo.js','src/game_inis.js','src/game_npc_soz.js','src/game_kostum.js','src/game_binek_kostum.js','src/game_at_beceri.js','src/game_binek_guc.js','src/game_cubuk.js','src/game_beceri_sure.js','src/kule_yapi.js','src/game_kule.js','src/kule_savas.js','src/kule_kosu.js','src/game_gecit.js'] # en sonda: bütün pencereler kurulduktan sonra
pre+='\n'+open('src/bazaar.cjs').read().split('module.exports=')[0]
s=pre+'\n'.join(open(m).read() for m in mods)+post
def rp(a,b,cnt=1):
    global s
    assert a in s,('EKSİK',a[:90]);s=s.replace(a,b,cnt)
rp("const inSafe=()=>","let inSafe=()=>");rp("const mountSoon=","let mountSoon=");rp("const ZONES=","let ZONES=")
n=s.count("Math.hypot(x-VILLAGE.x,z-VILLAGE.z)<");s=s.replace("Math.hypot(x-VILLAGE.x,z-VILLAGE.z)<","dVil(x,z)<");print('dVil',n)
rp("const M_=(kind==='boss'?BOSSMODEL[type]:MOBMODEL[type])==='wrok'&&WROK?WROK:MUT;","const mk_=kind==='boss'?BOSSMODEL[type]:MOBMODEL[type];const M_=mk_==='wrok'&&WROK?WROK:mk_==='zomb'&&ZOMB?ZOMB:MUT;")
rp("measureFit();WROK=await loadChar('warrok');","measureFit();WROK=await loadChar('warrok');try{ZOMB=await loadChar('zombie')}catch(e){console.warn('zombie',e)}")
rp("function die(){dead=true;deadT=4;","function die(){dead=true;deadT=4;clearMoveState();")
rp("const skLv=i=>","let skLv=i=>")
rp("if(crit){d*=2;","if(crit){d*=2+(S.critDmg||0)/100;")
# Volume is applied once inside base_pre.js (including remote audio).
rp("const k=1-e.hp/e.maxhp;u.crack=k;","const k=clamp(1-e.hp/e.maxhp,0,1);u.crack=k;")
rp("d.kind==='mat'&&(MATDEF[d.id].book!==undefined||MATDEF[d.id].chest)","d.kind==='mat'&&MATDEF[d.id]&&(MATDEF[d.id].book!==undefined||MATDEF[d.id].chest)")
s=s.replace("MATDEF[d.id].n+(d.q>1","(MATDEF[d.id]||{n:d.id}).n+(d.q>1")
rp("if(drag.moved>5&&drag.b===2){yaw-=dx*.006*P.ctl.sens;pitch=clamp(pitch+dy*.005*P.ctl.sens,.05,1.3)}","if(drag.moved>5&&drag.b===2){MDX+=dx;MDY+=dy}")
rp("for(const c of COL){const dx=x-c.x,dz=z-c.z;if(dx*dx+dz*dz<c.r*c.r)return false}return true}","for(const c of COL){const dx=x-c.x,dz=z-c.z;if(c.hw!=null){const co=Math.cos(c.ry||0),si=Math.sin(c.ry||0);const lx=co*dx-si*dz,lz=si*dx+co*dz;if(Math.abs(lx)<c.hw&&Math.abs(lz)<c.hd)return false;continue}if(dx*dx+dz*dz<c.r*c.r)return false}return true}")
rp("const far=d>230;","const far=d>Math.min(VISD,kdUfukSinir());")
rp("cascades:3,mode:'practical'","cascades:Q.casc||2,mode:'practical'");rp("new CSM({maxFar:420,","new CSM({maxFar:Q.shFar||190,");rp("if(!PRESETS[qk])qk='high';let Q=PRESETS[qk];","let Q=PRESETS[qk]||PRESETS.medium;")
rp("SAFE={x:VILLAGE.x,z:VILLAGE.z,r:50}","SAFE={x:VILLAGE.x,z:VILLAGE.z,r:VILLAGE.r-4}")
rp("try{ZOMB=await loadChar('zombie')}catch(e){console.warn('zombie',e)}","try{ZOMB=await loadChar('zombie')}catch(e){console.warn('zombie',e)}await loadNpcModels();")
rp("if(leaf){m.color.multiplyScalar(.72)}","if(leaf){m.color.multiplyScalar(.72)}if(leaf&&/Aspen/.test(preset))m.customProgramCacheKey=()=>'warmleaf';")
rp("m.onBeforeCompile=sh=>{sh.uniforms.uT=tUni.uT;","m.onBeforeCompile=sh=>{sh.uniforms.uT=tUni.uT;if(leaf&&/Aspen/.test(preset))sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\\n{float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.47,.24)*(.38+l*1.5),.37);}');")
rp("cy=ty+dist*Math.sin(pitch);cy=Math.max(cy,gY(cx,cz)+1.2);","cy=ty+dist*Math.sin(pitch);{const kf=camFit(tx,ty,tz,cx,cy,cz);cx=tx+(cx-tx)*kf;cy=ty+(cy-ty)*kf;cz=tz+(cz-tz)*kf}cy=Math.max(cy,gY(cx,cz)+1.2);")
rp("const seg=Q.tex>1?400:320;","const seg=Q.tex>1?600:500;")
rp("for(let z=-320;z<=320;z+=20){const x=90+(riverX(z)-P.x)*sc,y=90+(z-P.z)*sc;z===-320?","for(let z=-700;z<=700;z+=20){const x=90+(riverX(z)-P.x)*sc,y=90+(z-P.z)*sc;z===-700?")
rp(" // savaş alanında kuru ağaçlar"," try{for(const [x,z,k] of villageTreeSpots()){const y=H(x,z);if(!spaced(x,z))continue;groups[k].add(M4(x,y-.23,z,RS(0,6.28),RS(.75,1.05)));treeLocations.set(treeKey(x,z),[x,z]);COL.push({x,z,r:.43});placed++}}catch(e){console.warn(e)}\n // savaş alanında kuru ağaçlar")
rp("if(e.slT<=0){e.slT=c.slamCd*em;","if(e.slT<=0&&d<c.slamR+6){e.slT=c.slamCd*em;")
rp("else if(e.chT<=0&&d>7){","else if(e.chT<=0&&d>7&&d<22){")
rp("if(d<24&&canBeHit()){e.state='chase';","if(d<18&&canBeHit()){e.state='chase';")
rp(" {const gy=H(GATE.x-2,GATE.z);const sh=new THREE.Shape();sh.moveTo(-6,0);sh.lineTo(6,0);sh.lineTo(6,7.5);sh.quadraticCurveTo(0,11.5,-6,7.5);sh.lineTo(-6,0);const hole=new THREE.Path();hole.moveTo(-2.6,-.1);hole.lineTo(2.6,-.1);hole.lineTo(2.6,4.6);hole.quadraticCurveTo(0,7.2,-2.6,4.6);hole.lineTo(-2.6,-.1);sh.holes.push(hole);\n  const g=new THREE.ExtrudeGeometry(sh,{depth:2.4,bevelEnabled:true,bevelSize:.12,bevelThickness:.12,curveSegments:20});const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/2.4,uv.getY(i)/2.4);\n  const a=new THREE.Mesh(g,reg(MAT.stone));a.position.set(GATE.x-1.2,gy-.1,GATE.z);a.rotation.y=-Math.PI/2;a.castShadow=a.receiveShadow=true;scene.add(a);\n  door.add(M4(GATE.x-1.6,gy,GATE.z,-Math.PI/2,.82))}",'')
rp(" for(const [x,z] of [[GATE.x-8,GATE.z-7],[GATE.x-8,GATE.z+7]]){const l=new THREE.PointLight(0xff8a3a,12,18,2);l.position.set(x,H(x,z)+3.2,z);scene.add(l);FIRES.push(l);EMB.push(new THREE.Vector3(x,H(x,z)+2.6,z))}",'')
rp("if(d>P.ctl.follow+20){cancelCmd();log('Hedef çok uzaklaştı.','#b9a98a');return false}","if(d>Math.min(P.ctl.follow,24)+6){cancelCmd();setTarget(null);log('Hedef çok uzaklaştı.','#b9a98a');return false}")
rp("const rocks=await Promise.all(['rock_moss_set_01','rock_moss_set_02','boulder_01','rock_face_01'].map(id=>modelLOD(id,[55,200])));","const rocks=await Promise.all(['rock_moss_set_01','rock_moss_set_02','boulder_01'].map(id=>modelLOD(id,[55,200])));")
rp("const g=rocks[Math.floor(rnd()*4)];g.add(M4(x,y-.4,z,RS(0,6.28),RS(.8,2.8)))}","const g=rocks[Math.floor(rnd()*3)];const sc=RS(.8,2.4);g.add(M4(x,rockY(g,x,z,sc),z,RS(0,6.28),sc))}")
rp("const g=rocks[Math.floor(rnd()*3)];g.add(M4(x,H(x,z)-.3,z,RS(0,6),RS(.7,1.8)))","const g=rocks[Math.floor(rnd()*3)];const sc=RS(.7,1.8);g.add(M4(x,rockY(g,x,z,sc),z,RS(0,6),sc))")
rp("const later=(t,fn)=>hitQ.push({t,fn});","let later=(t,fn)=>hitQ.push({t,fn});")
open('src/main.js','w').write(s)
r=subprocess.run(['./node_modules/.bin/esbuild','src/main.js','--bundle','--format=iife','--minify','--target=es2020','--outfile=out/game.js'],capture_output=True,text=True)
if r.returncode:print(r.stderr[:3000]);sys.exit(1)
version=re.search(r"const GAME_BUILD='([0-9.]+)'",pre).group(1)
sh=open('shell.html').read();assert sh.count('__KOR_BUILD__')==1;sh=sh.replace('__KOR_BUILD__',version)
b=open('out/game.js').read().replace('</script','<\\/script')
open('out/index.html','w').write(sh+'\n<style id="kor-release-ui">'+open('../oyun/ui.css').read()+'\n'+open('arayuz.css').read()+'</style>\n<script>'+b+'</script>\n</body>\n</html>\n')
if os.path.isdir('/tmp/site'): open('/tmp/site/index.html','w').write(open('out/index.html').read())
print('ok',len(b))
