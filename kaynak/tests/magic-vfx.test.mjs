import fs from 'node:fs';import test from 'node:test';import assert from 'node:assert/strict';import * as THREE from 'three';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8'),vfx=read('../src/game_skill_vfx.js'),magic=read('../src/game_magic.js');
function make(cls='mag',quality=1){
 const scene=new THREE.Scene(),P={x:0,y:.15,z:0,cls},actor={obj:new THREE.Group(),an:{lock:.85,c:{acts:{}},once(name,ts){this.played=name;this.lock=.8}}},hand=new THREE.Bone(),holder=new THREE.Group(),camera=new THREE.PerspectiveCamera();
 hand.name='mixamorigRightHand';hand.position.set(-.35,1.0,.15);actor.obj.add(hand);hand.add(holder);holder.userData={bladeAxis:new THREE.Vector3(0,1,0),bladeEnd:.95};actor.kdMageStaff={holder};
 for(const n of ['bolt','area','guard','channel'])actor.an.c.acts['kd_magic_'+n]={getClip:()=>({duration:1.05})};
 const api=new Function('THREE','scene','P','VQ','gY','innerHeight','renderer','kdImpactKick','lightBurst','PAUSED','update','KD_WEAPON_LENGTH_SCALE','me','wHold','camera',vfx+'\n'+magic+'\n;return {KD_SPELL_FX,KD_FX_CAP,kdMagicProfile,kdMagicClipName,kdMagicCast,kdMagicImpact,kdMagicSource,kdSkillLink,kdMagicColumns,kdMagicCrown,kdSkillCastVfx,kdSkillImpactVfx,tickKdSkillVfx,scene}')(THREE,scene,P,()=>quality,(x,z)=>.15+x*.04+z*.02,900,{getPixelRatio:()=>1},()=>{},()=>{},false,()=>{},1.18,actor,holder,camera);
 return {...api,P,actor,hand,holder};
}
test('all original mage and spirit specializations have unique visual families, ranks and distinct cast body motions',()=>{
 const c=make(),samples=[['zone','atesfirt','ember'],['lance','buzmizrak','frost'],['chain','yildirim','storm'],['meteor','meteor','ember'],['drain','ruhpatl','void'],['chain','golgezincir','void'],['orb','karakure','void'],['implode','bosluk','void'],['smite','ilahidarbe','holy'],['pierce','ruhmizrak','holy'],['holy','kutsal','holy'],['judge','yargi','holy'],['breath','ejderalev','dragon'],['cone','ruhpence','dragon'],['pierce','kadimnefes','dragon'],['meteor','ejderfirt','dragon']];
 for(const [t,id,mode] of samples){const a=c.kdMagicProfile({t,id,lv:1}),b=c.kdMagicProfile({t,id,lv:26});assert.equal(a.mode,mode);assert.ok(b.scale>a.scale&&b.life>a.life&&b.rank===4);}
 assert.equal(c.kdMagicClipName({t:'lance'}),'kd_magic_bolt');assert.equal(c.kdMagicClipName({t:'zone'}),'kd_magic_area');assert.equal(c.kdMagicClipName({t:'weaponAura'}),'kd_magic_guard');assert.equal(c.kdMagicClipName({t:'orb'}),'kd_magic_channel');
});
test('staff light and wide spiral follow the crystal in motion, without extending the gameplay lock',()=>{
 const c=make(),s={t:'meteor',id:'meteor',col:0xff6a20,mp:45,lv:26};c.kdSkillCastVfx(s);
 assert.equal(c.actor.an.played,'kd_magic_area');assert.equal(c.actor.an.lock,.85);
 const orb=c.KD_SPELL_FX.find(f=>f.obj.name==='kd_magic_orb_ember').obj,crown=c.KD_SPELL_FX.find(f=>f.obj.name==='kd_magic_crown_ember').obj;
 assert.ok(orb&&crown);c.tickKdSkillVfx(.1);assert.ok(orb.position.distanceTo(new THREE.Vector3(...c.kdMagicSource()))<1e-6);
 c.hand.position.x+=.32;c.hand.rotation.z=.4;c.tickKdSkillVfx(.1);assert.ok(orb.position.distanceTo(new THREE.Vector3(...c.kdMagicSource()))<1e-6);assert.ok(crown.position.distanceTo(orb.position)<1e-6);
 c.tickKdSkillVfx(3);assert.equal(c.scene.children.length,0);
});
test('holy/elemental columns anchor to terrain; full-screen effects are bounded and resource-clean',()=>{
 for(const cls of ['mag','spi']){
  const c=make(cls,.45),s={t:cls==='mag'?'lance':'judge',id:cls==='mag'?'buzmizrak':'yargi',lv:18,mp:40,col:0xffdd88};
  c.kdSkillImpactVfx(s,2,3,5,1.4);const a=c.KD_SPELL_FX.find(f=>f.obj.name.startsWith('kd_magic_columns'));
  assert.ok(a);assert.ok(a.obj.geometry.attributes.position.count>=12);assert.ok(a.obj.material.depthWrite===false);
  for(const f of c.KD_SPELL_FX)assert.ok(Array.from(f.obj.geometry.attributes.position.array).every(Number.isFinite));
  let disposed=0;a.obj.geometry.addEventListener('dispose',()=>disposed++);
  for(let i=0;i<50;i++)c.kdSkillImpactVfx(s,i/12,3,3,1.5);
  assert.ok(c.KD_SPELL_FX.length<=c.KD_FX_CAP&&disposed>0);c.tickKdSkillVfx(4);assert.equal(c.scene.children.length,0);
 }
});
test('warrior retains the original effect route and does not get caster crowns',()=>{
 const c=make('war');c.kdSkillCastVfx({t:'weaponAura',col:0x60c7ff,lv:12,mp:18});assert.equal(c.KD_SPELL_FX.length,4);assert.ok(c.KD_SPELL_FX.every(f=>!f.obj.name.startsWith('kd_magic')));
});
