import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const specSrc=read('../src/game_spec.js'),clsSrc=read('../src/game_cls.js'),pre=read('../base_pre.js'),combat=read('../src/game_combat.js');
test('all eight specialties have five active skills and one timed class aura, with passive points refunded once',()=>{
 const p={cls:'war',lvl:20,spec:'war_kilic',sp:2,ss:{war_kilic:{a:[1,2,3,4],p:[1,2,3]}},fx:{},hp:100,mp:100};
 const c=vm.createContext({P:p,S:{atk:100,hp:100,mp:100},CLASSES:{war:{},asn:{},mag:{},spi:{}},FXN:{},cds:[],SKN:4,calc(){},SKILLS:null,skLv:null,skOpen:null,skStat:null});
 vm.runInContext(read('../src/game_skill_vfx.js').split('const KD_FX_STYLES')[0]+'\n'+specSrc.slice(specSrc.indexOf('const SPECS='),specSrc.indexOf('// menzil:'))+';this.specs=SPECS;this.migrate=kdMigratePassive;this.auraStats=kdAuraStats;',c);
 assert.equal(c.migrate(p),6);assert.equal(p.sp,8);assert.equal(c.migrate(p),0);assert.equal(p.ss.war_kilic.a[4],1);assert.equal(p.ss.war_kilic.p,undefined);
 assert.equal(c.SKN,8);assert.equal(c.cds.length,8);
 const cols=new Set();for(const [k,sp] of Object.entries(c.specs)){assert.equal(sp.pas,undefined);assert.equal(sp.act.length,k==='mag_element'?6:5);assert.equal(sp.act.filter(x=>x.t==='weaponAura').length,k==='mag_element'?0:1);cols.add(sp.act[4].col)}assert.equal(cols.size,5);
 for(const k of ['spi_ilahi','spi_ejder']){assert.equal(c.specs[k].act[2].t,'blessing');assert.equal(c.specs[k].act[3].t,'dragonRoar')}
 p.cls='spi';p.spec='spi_ilahi';p.ss.spi_ilahi={a:[1,1,1,1,1]};p.fx.ayBlessing={cls:'spi',t:35,v:25};c.calc();assert.equal(c.S.reduce,25);assert.equal(c.skStat(2).dur,35);assert.equal(c.skStat(2).v,25);assert.equal(c.skStat(3).radius,7.3);
 p.fx.ayBlessing.t=0;c.S.reduce=0;c.calc();assert.equal(c.S.reduce,0);
 assert.equal(c.auraStats(1).dur,30);assert.equal(c.auraStats(10).dur,66);assert.equal(c.auraStats(26).dur,130);
 assert.equal(c.auraStats(26).v,32);assert.ok(c.auraStats(10).cd>c.auraStats(10).dur);
 assert.ok(!read('../src/game_hud.js').includes('Pasif yetenekler'));assert.ok(pre.includes('function tickTrail(dt){TP.length=0;trail.visible=false;trailOn=0}'));assert.ok(!combat.slice(combat.indexOf('function atkLand'),combat.indexOf('function tickAtk')).includes('slashArc('));
});
test('aura follows each weapon, restores original material and removes animated, elongated flame on expiry',()=>{
 const a=new THREE.Group(),b=new THREE.Group(),c=new THREE.Group();
 const mat=new THREE.MeshStandardMaterial({color:0x555555,emissive:0x123456,emissiveIntensity:.6});
 for(const group of [a,b,c]){group.add(new THREE.Mesh(new THREE.BoxGeometry(1,1,1),mat));group.userData={bladeStart:.15,bladeEnd:1.05,bladeAxis:new THREE.Vector3(0,1,0)}}
 const p={cls:'war',fx:{weaponAura:{cls:'war',t:30,v:12}}};const state={P:p,THREE,dead:false,wHold:a,KD_AURA:{war:{col:0x60c7ff},asn:{col:0x57e5a0},mag:{col:0xa37aff},spi:{col:0xffbc58}},calc(){}};
 const context=vm.createContext(state);
 vm.runInContext(clsSrc.slice(clsSrc.indexOf('let auraWeapon='),clsSrc.indexOf('{const oldUpdate=update;update=function(dt){oldUpdate(dt);tickWeaponAura(dt)'))+';this.tick=tickWeaponAura;',context);
 for(const [id,holder] of [['war',a],['asn',b],['mag',c],['spi',a]]){p.cls=id;p.fx.weaponAura.cls=id;context.wHold=holder;context.tick(.016);
  assert.notEqual(holder.children[0].material,mat);assert.equal(holder.children[0].material.emissive.getHex(),state.KD_AURA[id].col);const flame=holder.children.find(o=>o.userData.kdWeaponFlame);assert.ok(flame);assert.equal(holder.children[0].children.length,0);
  flame.geometry.computeBoundingBox();assert.ok(flame.geometry.boundingBox.max.y>1.35);assert.ok(flame.geometry.boundingBox.max.x>.1);assert.equal(flame.material.uniforms.uColor.value.getHex(),state.KD_AURA[id].col);
  const time=flame.material.uniforms.uTime.value;context.tick(.3);assert.ok(flame.material.uniforms.uTime.value>time);assert.ok(flame.material.uniforms.uFade.value>.5);
 }
 const last=a.children.find(o=>o.userData.kdWeaponFlame);let disposed=0;last.geometry.addEventListener('dispose',()=>disposed++);p.fx.weaponAura.t=0;context.tick(.016);assert.equal(disposed,1);for(const group of [a,b,c]){assert.equal(group.children[0].material,mat);assert.equal(group.children[0].children.length,0);assert.equal(group.children.length,1)}assert.equal(mat.emissive.getHex(),0x123456);assert.equal(mat.emissiveIntensity,.6);
});

test('Night Fire uses a restrained two-layer purple flame on the crystal, and restores both layers on expiry',()=>{
 const holder=new THREE.Group(),mat=new THREE.MeshStandardMaterial({emissive:0x000000});holder.add(new THREE.Mesh(new THREE.BoxGeometry(.2,.2,.2),mat));holder.userData={bladeStart:.61,bladeEnd:1.015,bladeAxis:new THREE.Vector3(0,1,0)};
 const P={cls:'mag',fx:{weaponAura:{cls:'mag',t:30,v:12}}},context=vm.createContext({P,THREE,dead:false,wHold:holder,KD_AURA:{mag:{col:0xa37aff}},calc(){}});
 vm.runInContext(clsSrc.slice(clsSrc.indexOf('let auraWeapon='),clsSrc.indexOf('{const oldUpdate=update;update=function(dt){oldUpdate(dt);tickWeaponAura(dt)'))+';this.tick=tickWeaponAura;',context);
 context.tick(.30);const flames=holder.children.filter(x=>x.userData.kdWeaponFlame);assert.equal(flames.length,2);
 flames[0].geometry.computeBoundingBox();const box=flames[0].geometry.boundingBox;assert.ok(box.max.y>1.25&&box.max.y<1.40&&box.max.x<.21&&box.max.x>.12&&box.min.y>.70);
 let disposed=0;for(const f of flames)f.geometry.addEventListener('dispose',()=>disposed++);P.fx.weaponAura.t=0;context.tick(.016);assert.equal(disposed,2);assert.equal(holder.children.length,1);assert.equal(holder.children[0].material,mat);
});


test('bell uses thirteen rim lights and the persistent right-hand halo; cloth and other PBR materials remain untouched',()=>{
 const P={cls:'spi',fx:{weaponAura:{cls:'spi',t:30,v:12}}},scene=new THREE.Scene(),holder=new THREE.Group();
 const state={P,THREE,mergeGeometries,dead:false,wHold:holder,KD_AURA:{spi:{col:0xffbc58}},calc(){}},c=vm.createContext(state);
 const fan=read('../src/game_fan.js');
 vm.runInContext(fan+'\n'+clsSrc.slice(clsSrc.indexOf('let auraWeapon='),clsSrc.indexOf('{const oldUpdate=update;update=function(dt){oldUpdate(dt);tickWeaponAura(dt)'))+';this.makeFan=kdMakeFan;this.configure=kdFanConfigureLight;this.tick=tickWeaponAura;this.cast=kdFanSetCastGlow;this.tipTick=kdFanTipTick;',c);
 const inner=c.makeFan(0);holder.add(inner);scene.add(holder);holder.userData={kdFan:true,bladeStart:.11,bladeEnd:.35,bladeAxis:new THREE.Vector3(0,1,0)};c.configure(holder,inner,0);const l=holder.kdFanLight;
 const other=[];inner.traverse(o=>{if(o.isMesh&&!o.userData.kdFanMetalTips&&!o.userData.kdFanAuraEffect)other.push([o,o.material,o.material.emissive.getHex(),o.material.emissiveIntensity])});
 const assertCloth=()=>{for(const [o,m,col,power] of other){assert.equal(o.material,m);assert.equal(m.emissive.getHex(),col);assert.equal(m.emissiveIntensity,power)}};
 assert.equal(l.points.geometry.attributes.position.count,13);assert.equal(l.points.visible,false);assert.equal(l.halo.visible,false);assertCloth();
 c.tick(0);assert.ok(l.halo.visible&&l.points.visible,'visible immediately on activation');c.tick(.35);assert.ok(l.points.visible);assert.ok(l.halo.material.uniforms.uStrength.value>.8);assert.ok(l.tips.emissiveIntensity>0&&l.tips.emissive.getHex()===0xffbc58);assertCloth();assert.ok(!holder.children.some(o=>o.userData.kdWeaponFlame));
 // Weapon socket transformations move the halo with the real right hand,
 // even several seconds after the cast animation has finished.
 const hand=new THREE.Bone();hand.name='mixamorigRightHand';scene.add(hand);hand.add(holder);holder.position.set(.03,.1,.05);
 for(let i=0;i<5;i++){hand.position.set(i*.2,1+i*.07,-i*.15);hand.rotation.set(i*.2,i*.3,i*.13);scene.updateMatrixWorld(true);c.tick(1);
 assert.ok(l.halo.getWorldPosition(new THREE.Vector3()).distanceTo(holder.getWorldPosition(new THREE.Vector3()))<1e-7);assert.ok(l.halo.visible&&l.halo.material.uniforms.uStrength.value>.72);}
 const action={time:.32,getClip:()=>({name:'kd_magic_aykutsama',duration:1.15,userData:{hit:.62}})},actor={an:{cur:action},kdFan:{holder}};
 c.cast(actor,0x88d7ff);c.tipTick(actor,.06);assert.equal(l.tips.emissive.getHex(),0x88d7ff);assert.ok(l.halo.visible);assert.equal(l.halo.material.uniforms.uColor.value.getHex(),0xffbc58);assertCloth();
 actor.an.cur=null;c.tipTick(actor,.06);assert.equal(l.tips.emissive.getHex(),0xffbc58);assertCloth();
 P.fx.weaponAura.t=0;c.tick(.1);assert.equal(l.halo.visible,false);assert.equal(l.points.visible,false);assert.equal(l.tips.emissiveIntensity,0);assertCloth();
 const stronger=c.makeFan(2),h=new THREE.Group();h.add(stronger);h.userData.kdFan=true;c.configure(h,stronger,9);assert.equal(h.kdFanLight.points.visible,true);assert.equal(h.kdFanLight.tips.emissive.getHex(),0xffb64a);
 assert.equal(h.kdFanLight.halo.visible,false,'upgrade shine is not the skill buff');
 P.fx.weaponAura.t=30;c.tick(.3);assert.ok(l.halo.visible);
 c.wHold=h;scene.add(h);c.tick(.1);assert.equal(l.halo.visible,false);assert.ok(h.kdFanLight.halo.visible);
 c.dead=true;c.tick(.1);assert.equal(h.kdFanLight.halo.visible,false);assert.equal(P.fx.weaponAura,undefined);
 stronger.traverse(o=>{if(o.isMesh&&!o.userData.kdFanMetalTips&&!o.userData.kdFanAuraEffect)assert.equal(o.material.emissive.getHex(),0)});
});
