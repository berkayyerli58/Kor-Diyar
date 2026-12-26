import fs from 'node:fs';import test from 'node:test';import assert from 'node:assert/strict';import * as THREE from 'three';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8'),vfx=read('../src/game_skill_vfx.js'),magic=read('../src/game_magic.js');
function make(cls='mag',quality=1){
 const scene=new THREE.Scene(),P={x:0,y:.15,z:0,cls},actor={obj:new THREE.Group(),an:{lock:.85,c:{acts:{}},once(name,ts){this.played=name;this.cur=this.c.acts[name];this.lock=.8}}},hand=new THREE.Bone(),holder=new THREE.Group(),camera=new THREE.PerspectiveCamera();
 const left=new THREE.Bone();left.name='mixamorigLeftHand';left.position.set(.35,1.08,.15);actor.obj.add(left);hand.name='mixamorigRightHand';hand.position.set(-.35,1.0,.15);actor.obj.add(hand);hand.add(holder);holder.userData={bladeAxis:new THREE.Vector3(0,1,0),bladeEnd:.95};actor.kdMageStaff={holder};if(cls==='spi'){holder.userData.kdFan=true;actor.kdFan={holder}}
 for(const n of ['bolt','area','guard','channel'])actor.an.c.acts['kd_magic_'+n]={getClip:()=>({duration:1.05})};
 for(const n of ['atesfirt','buzmizrak','yildirim','meteor','ruhpatl','golgezincir','karakure','bosluk','ilahidarbe','ruhmizrak','kutsal','yargi','ejderalev','ruhpence','kadimnefes','ejderfirt','aykutsama','ejderyankisi','nightfire','goldspirit','golgepence','alevdarbe','runhalka'])actor.an.c.acts['kd_magic_'+n]={getClip:()=>({duration:1.18,userData:{hit:.4}})};
 const api=new Function('THREE','scene','P','VQ','gY','innerHeight','renderer','kdImpactKick','lightBurst','PAUSED','update','KD_WEAPON_LENGTH_SCALE','me','wHold','camera','dead','calc','kdRigBone',vfx+'\n'+magic+'\n;return {KD_SPELL_FX,KD_FX_CAP,kdMagicProfile,kdMagicClipName,kdMagicCast,kdMagicImpact,kdMagicSource,kdSkillLink,kdMagicColumns,kdMagicCrown,kdSkillCastVfx,kdSkillImpactVfx,tickKdSkillVfx,scene,kdTickBlessing,kdDragonRoarVfx}')(THREE,scene,P,()=>quality,(x,z)=>.15+x*.04+z*.02,900,{getPixelRatio:()=>1},()=>{},()=>{},false,()=>{},1.18,actor,holder,camera,false,()=>{},(root,n)=>root.getObjectByName('mixamorig'+n));
 return {...api,P,actor,hand,left,holder};
}
test('all original mage and spirit specializations have unique visual families, ranks and distinct cast body motions',()=>{
 const c=make(),samples=[['zone','atesfirt','ember'],['lance','buzmizrak','frost'],['chain','yildirim','storm'],['meteor','meteor','ember'],['drain','ruhpatl','void'],['chain','golgezincir','void'],['orb','karakure','void'],['implode','bosluk','void'],['smite','ilahidarbe','holy'],['pierce','ruhmizrak','holy'],['holy','kutsal','holy'],['judge','yargi','holy'],['breath','ejderalev','dragon'],['cone','ruhpence','dragon'],['pierce','kadimnefes','dragon'],['meteor','ejderfirt','dragon']];
 for(const [t,id,mode] of samples){const a=c.kdMagicProfile({t,id,lv:1}),b=c.kdMagicProfile({t,id,lv:34});assert.equal(a.mode,mode);assert.ok(b.scale>a.scale&&b.life>a.life&&b.rank===3);}
 assert.equal(c.kdMagicClipName({t:'lance'}),'kd_magic_bolt');assert.equal(c.kdMagicClipName({t:'zone'}),'kd_magic_area');assert.equal(c.kdMagicClipName({t:'weaponAura'}),'kd_magic_guard');assert.equal(c.kdMagicClipName({t:'orb'}),'kd_magic_channel');
 const names=samples.map(([t,id])=>c.kdMagicClipName({t,id}));assert.equal(new Set(names).size,16);assert.equal(c.kdMagicClipName({t:'weaponAura',id:'weapon_aura'},'mag'),'kd_magic_nightfire');assert.equal(c.kdMagicClipName({t:'weaponAura',id:'weapon_aura'},'spi'),'kd_magic_goldspirit');
});
test('staff light and wide spiral follow the crystal in motion, with the authored animation lock',()=>{
 const c=make(),s={t:'meteor',id:'meteor',col:0xff6a20,mp:45,lv:26};c.kdSkillCastVfx(s);
 assert.equal(c.actor.an.played,'kd_magic_meteor');assert.ok(Math.abs(c.actor.an.lock-1.18*.96*.98)<1e-6);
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

test('Night Fire has a compact low-brightness crystal effect and no oversized ground field',()=>{
 const m=make('mag'),sp=make('spi'),skill={t:'weaponAura',id:'weapon_aura',lv:1,mp:18,col:0xa37aff};
 for(const c of [m,sp]){c.kdMagicCast(skill);c.tickKdSkillVfx(.22)}
 assert.equal(m.actor.an.played,'kd_magic_nightfire');assert.equal(sp.actor.an.played,'kd_magic_goldspirit');
 const orb=c=>c.KD_SPELL_FX.find(x=>x.obj.name.startsWith(c.P.cls==='spi'?'kd_fan_light':'kd_magic_orb')).obj;
 assert.ok(orb(m).scale.x<1.4&&orb(sp).scale.x<1.25);assert.ok(orb(m).material.uniforms.uPower.value<.8);assert.ok(!m.KD_SPELL_FX.some(x=>x.obj.name.startsWith('kd_magic_columns')));assert.ok(orb(m).position.distanceTo(new THREE.Vector3(...m.kdMagicSource()))<1e-6);
});

test('short recorded effort sounds are scheduled once per successful cast, class-specific, and cancelled on actor change or death',()=>{
 const P={cls:'mag'},me={},queue=[],calls=[],moves={nightfire:{hit:.46},goldspirit:{hit:.42}};
 const makeVoice=new Function('P','me','later','playSnd','KD_MAGIC_MOVES','const KD_WAR_SKILL_TEMPO=.86,KD_PLAYABLE_CLASSES=["war","mag","spi","nin"];'+magic.slice(magic.indexOf('function kdMagicClass('),magic.indexOf('function kdMagicProfile'))+';'+magic.slice(magic.indexOf('function kdCastVoice('),magic.indexOf('function kdMagicCast('))+';let dead=false;return {voice:kdCastVoice,change:()=>me={},kill:()=>dead=true}');
 const v=makeVoice(P,me,(t,fn)=>queue.push({t,fn}),(...a)=>calls.push(a),moves);
 v.voice({t:'weaponAura',id:'weapon_aura'});assert.equal(queue.length,1);assert.ok(queue[0].t>.25&&queue[0].t<.40);queue.shift().fn();assert.equal(calls[0][0],'nida_eb');
 P.cls='spi';v.voice({t:'weaponAura',id:'weapon_aura'});queue.shift().fn();assert.equal(calls[1][0],'nida_kb');
 P.cls='war';v.voice({t:'rage'});queue.shift().fn();assert.equal(calls[2][0],'nida_eb');assert.ok(calls[2][4]<=calls[0][4]);assert.ok(calls.every(a=>a[3]<=.4));
 v.voice({t:'rage'});v.change();queue.shift().fn();assert.equal(calls.length,3);
 v.voice({t:'rage'});v.kill();queue.shift().fn();assert.equal(calls.length,3);
 const idx=JSON.parse(read('../../oyun/assets/sfx/index.json'));
 for(const cat of ['nida_e','nida_eb','nida_k','nida_kb','aci_e','aci_k','sv_kedi','sv_ot','sv_orum','sv_olu','sv_darbe']){assert.ok(idx[cat].length>=1);for(const f of idx[cat])assert.ok(fs.statSync(new URL('../../oyun/assets/sfx/'+f,import.meta.url)).size>1000);}
});

test('Ay Işığı casts retain distinct round lights, Ay Halesi uses the right grip, and transient effects clean themselves up',()=>{
 const c=make('spi');c.holder.userData.kdFan=true;const ids=['ilahidarbe','ruhmizrak','kutsal','yargi','ejderalev','ruhpence','kadimnefes','ejderfirt','aykutsama','ejderyankisi','weapon_aura'],styles=new Set();
 for(const id of ids){const s={id,t:id==='weapon_aura'?'weaponAura':'smite',lv:16,mp:25,col:0xffefa0};c.kdMagicCast(s);
 const orb=c.KD_SPELL_FX.find(f=>f.obj.name==='kd_fan_light_'+id)?.obj;assert.ok(orb);styles.add(orb.material.uniforms.uStyle.value);
 assert.ok(c.actor.an.lock>.8&&c.actor.an.lock<1.5,'quick, readable cast duration');c.tickKdSkillVfx(.35);assert.ok(orb.scale.x>.62&&orb.scale.x<1.28);const right=id==='weapon_aura';const focus=()=>right?c.holder.getWorldPosition(new THREE.Vector3()):c.left.localToWorld(new THREE.Vector3(0,.054,0));assert.ok(orb.position.distanceTo(focus())<1e-6);
 const before=orb.position.clone();c.hand.position.x+=.17;c.hand.rotation.x+=.19;c.tickKdSkillVfx(.05);assert.ok(right?orb.position.distanceTo(before)>.1:orb.position.distanceTo(before)<1e-6,'only Ay Halesi follows the fan hand');c.left.position.x+=.18;c.left.rotation.x=.32;c.tickKdSkillVfx(.11);assert.ok(orb.position.distanceTo(focus())<1e-6);
 c.actor.an.cur=null;c.tickKdSkillVfx(.02);assert.equal(c.scene.children.length,0,'interrupted casts immediately dispose their charge light');
 }assert.equal(styles.size,ids.length);
});

test('lunar blessing follows the player while active and its four meshes dispose on expiry',()=>{
 const c=make('spi');c.P.fx={ayBlessing:{cls:'spi',v:25,t:35,lv:34}};c.kdTickBlessing(.6);
 const g=c.scene.getObjectByName('kd_lunar_blessing');assert.ok(g);assert.equal(g.children.length,4);
 const shell=g.children[1];assert.equal(shell.geometry.type,'SphereGeometry');
 assert.ok(shell.position.y+shell.scale.y>2.5&&shell.position.y-shell.scale.y<=0);
 assert.equal(shell.material.depthWrite,false);
 c.actor.obj.position.set(4,.5,-3);c.kdTickBlessing(.25);assert.deepEqual(g.position.toArray(),[4,.5,-3]);
 assert.ok(g.children[0].material.uniforms.uFade.value>.9);
 // 1. seviyede ışık mızrakları kapalı, halka çok hafif; Master'da belirginleşir.
 c.P.fx.ayBlessing.lv=1;c.kdTickBlessing(.05);assert.equal(g.children[0].visible,false);assert.ok(shell.material.uniforms.uFade.value>.6);const low=g.children[2].material.uniforms.uFade.value;assert.ok(low<.15);
 c.P.fx.ayBlessing.lv=16;c.kdTickBlessing(.05);assert.equal(g.children[0].visible,true);assert.ok(g.children[2].material.uniforms.uFade.value>low*3);
 let disposed=0;g.children.forEach(o=>o.geometry.addEventListener('dispose',()=>disposed++));
 delete c.P.fx.ayBlessing;c.kdTickBlessing(.1);assert.equal(c.scene.children.length,0);assert.equal(disposed,4);
});
test('dragon roar produces a unique rising crest, terrain field and bounded finite effects',()=>{
 const c=make('spi');c.kdDragonRoarVfx({id:'ejderyankisi',t:'dragonRoar',lv:16,col:0xe9b05a},2,3,7.3);
 const crest=c.scene.getObjectByName('kd_dragon_roar_crest');assert.ok(crest);assert.ok(crest.geometry.attributes.position.count>100);assert.equal(c.KD_SPELL_FX.length,5);assert.ok(c.scene.getObjectByName('ay_sinir'));
 const head=c.scene.getObjectByName('ay_gok_ejderi'),jet=c.scene.getObjectByName('ay_nefes');
 assert.ok(head&&jet&&!jet.visible);
 for(const key of ['uBase','uHi','uCore']){
  const fire=crest.material.uniforms[key].value;
  assert.ok(fire.r>fire.b);
  for(const part of [head,jet])assert.ok(part.material.uniforms[key].value.equals(fire));
 }
 assert.ok(head.geometry.attributes.aJaw.array.some(x=>x===1));
 c.tickKdSkillVfx(.41);assert.ok(jet.visible);assert.ok(head.position.y>2);
 const mouth=new THREE.Vector3(0,-.4,1.19).applyQuaternion(head.quaternion).multiplyScalar(head.scale.x).add(head.position);
 assert.ok(jet.position.distanceTo(mouth)<.001);
 
 for(const e of c.KD_SPELL_FX)assert.ok(Array.from(e.obj.geometry.attributes.position.array).every(Number.isFinite));
 c.tickKdSkillVfx(3);assert.equal(c.scene.children.length,0);
});

test('Ay Işığı • iki darbe ayrı silüet taşır ve önceki etkiyi geride bırakmaz',()=>{
 for(const quality of [.45,1]){
  const c=make('spi',quality);
  for(const [id,t,forms] of [['ilahidarbe','smite',['ay_ilahi','ay_sis','ay_mor_bekci']],['ruhmizrak','pierce',['ay_yel']]]){
   const s={id,t,lv:16};
   if(t==='smite')c.kdSkillLink(s,[1,12,3],[1,.6,3],.5,.12);
   c.kdMagicImpact(s,1,3,2.6,1.3);
   assert.deepEqual(c.scene.children.map(o=>o.name).filter(n=>n.startsWith('ay_')&&n!=='ay_sim'),forms);
   assert.equal(c.KD_SPELL_FX.length,forms.length+1);assert.equal(c.scene.children.at(-1).material.uniforms.uForm.value,0);
   const fire=c.scene.children[0];fire.geometry.computeBoundingBox();
   assert.ok(fire.geometry.boundingBox.max.y>2.5);
   c.tickKdSkillVfx(.19);
   for(const o of c.scene.children)assert.ok(Array.from(o.geometry.attributes.position.array).every(Number.isFinite));
   if(t==='smite'){c.tickKdSkillVfx(.72);assert.ok(c.scene.getObjectByName('ay_mor_bekci'))}
   c.tickKdSkillVfx(1);assert.equal(c.scene.children.length,0);
  }
 }
});

test('Ay Işığı • hayaletler yükselir, hasar alanı korunur ve görsel nesneler temizlenir',()=>{
 for(const quality of [.45,1]){
  const c=make('spi',quality);
  c.kdMagicImpact({id:'ilahidarbe',t:'smite',lv:34},3,5,2.6,1.3);
  const shade=c.scene.getObjectByName('ay_mor_bekci');
  const y=shade.position.y;
  assert.equal(shade.material.depthWrite,false);assert.ok(shade.material.transparent);
  c.tickKdSkillVfx(.26);assert.ok(shade.position.y>y+1.7);
  c.tickKdSkillVfx(1);assert.equal(c.scene.children.length,0);
  c.kdDragonRoarVfx({id:'ejderyankisi',t:'dragonRoar',lv:34},3,5,8);
  const field=c.scene.getObjectByName('ay_sinir');
  field.geometry.computeBoundingBox();assert.equal(field.geometry.boundingBox.max.x,8);
  c.tickKdSkillVfx(.41);assert.equal(c.scene.getObjectByName('ay_nefes').visible,true);
  c.tickKdSkillVfx(1.2);assert.equal(c.KD_SPELL_FX.length,0);
 }
});

test('Ay Işığı • beş büyüde temas öncesi hız korunur, toparlanma yumuşar, kesilen hamle yeni eyleme taşınmaz',()=>{
 const P={cls:'spi'},queue=[];
 const recover=new Function('P','later',magic.slice(magic.indexOf('const KD_AY_RECOVERY'),magic.indexOf('function kdMagicAnimate'))+';return kdAyRecovery')(P,(t,fn)=>queue.push({t,fn}));
 for(const id of ['ilahidarbe','ruhmizrak','ejderyankisi','aykutsama','goldspirit']){
  const mixer=new THREE.AnimationMixer(new THREE.Group()),clip=new THREE.AnimationClip(id,1.2,[]);
  clip.userData={kdMagicPose:id,kdFanCast:true,hit:.4};
  const a=mixer.clipAction(clip).play(),actor={an:{cur:a}};
  const extra=recover(actor,a,clip);assert.ok(extra>.2&&extra<.3);
  const event=queue.shift();assert.equal(event.t,.4);mixer.update(.4);assert.equal(a.time,.4);
  event.fn();mixer.update(.13);assert.ok(a.getEffectiveTimeScale()<.76);
  a.reset().setEffectiveTimeScale(1).play();recover(actor,a,clip);actor.an.cur=null;queue.shift().fn();
  mixer.update(.17);assert.equal(a.getEffectiveTimeScale(),1);
  P.cls='mag';assert.equal(recover(actor,a,clip),0);P.cls='spi';
 }
});
