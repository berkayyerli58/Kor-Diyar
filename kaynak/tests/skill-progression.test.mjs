import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const spec=read('../src/game_spec.js'),vfx=read('../src/game_skill_vfx.js'),pre=read('../base_pre.js');
const specLogic=spec.slice(spec.indexOf('const SPECS='),spec.indexOf('// menzil:'));
const upgrade=spec.slice(spec.indexOf('skillUp=function(i,source)'),spec.indexOf('NPCS.push({id:\'ustasi\''));
const art=vfx.slice(0,vfx.indexOf('const KD_FX_STYLES'));
const make=(P={cls:'war',lvl:10,sp:0,mats:{}})=>{
 const events=[],c=vm.createContext({P,CLASSES:{war:{},mag:{},spi:{},asn:{}},FXN:{},SKN:4,cds:[],S:{hp:100,mp:100,atk:100,reduce:0},calc(){},SKILLS:null,skLv:null,skOpen:null,skStat:null,skillUp:null,refreshBooks:null,MATDEF:{},useMat(){},rollTable(){return[]},RI:()=>0,kdClassAvailable:k=>['war','mag','spi'].includes(k),me:null,log:s=>events.push(s),banner(){},pillarFx(){},playSnd(){},qEvent(){},renderHot(){},refreshWins(){},save(){},$:()=>({hidden:true}),kdCharSwitch:s=>events.push(s),renderSk(){},Math:Object.create(Math)});
 vm.runInContext(art+specLogic+upgrade+';this.ensure=kdEnsureSpec;this.specsOf=specsOf;this.labels=kdRankLabel;this.badge=kdRankBadge;this.mode=kdRankUpgrade;this.rank=kdSkillRank;this.bookId=bookId;',c);return {c,P,events}
}
test('level-five master lesson per class, unlock once, and no selectable legacy branch',()=>{
 for(const [cl,k] of Object.entries({war:'war_yikim',mag:'mag_element',spi:'spi_ilahi'})){
  const {c,P}=make({cls:cl,lvl:4,sp:8,mats:{}});assert.equal(c.ensure(P),null);assert.equal(c.SKILLS().length,0);assert.equal(c.specsOf(cl).length,1);assert.equal(c.specsOf(cl)[0][0],k);assert.equal(c.ensure(P,true),null);P.lvl=5;assert.equal(c.ensure(P),null);c.ensure(P,true);assert.equal(P.spec,k);assert.equal(P.sp,8);assert.deepEqual(Array.from(P.ss[k].a),Array(cl==='mag'?6:5).fill(1));c.ensure(P);assert.equal(P.sp,8);assert.equal(c.SKILLS().length,cl==='mag'?6:5)
 }
 const {c}=make({cls:'asn',lvl:30,sp:5,mats:{}});assert.equal(c.specsOf('asn').length,0)
});
test('old branches retain invested levels, remap books and depot stacks once, without changing currency or gear',()=>{
 const P={cls:'mag',lvl:70,spec:'mag_karanlik',sp:11,specInit:1,mats:{book_mag_karanlik_0:3,book_mag_element_0:2,book_war_yikim_0:7},depotStacks:{mats:{book_mag_karanlik_3:5}},ss:{mag_karanlik:{a:[26,11,10,7,1],p:[2]},mag_element:{a:[4,3,1,9,1]}},gold:900,inv:[{id:7}]};
 const {c}=make(P);c.ensure(P);assert.equal(P.spec,'mag_element');assert.deepEqual(Array.from(P.ss.mag_element.a),[34,17,16,9,1,1]);assert.equal(P.sp,13);assert.equal(P.mats.book_mag_element_0,5);assert.equal(P.mats.book_war_yikim_0,7);assert.equal(P.depotStacks.mats.book_mag_element_3,5);assert.equal(P.gold,900);assert.equal(P.inv[0].id,7);assert.ok(P.kdLegacySkillBranches.mag_karanlik);
 c.ensure(P);assert.deepEqual(Array.from(P.ss.mag_element.a),[34,17,16,9,1,1]);assert.equal(P.sp,13);assert.equal(P.mats.book_mag_element_0,5)
});
test('normal 15 to M1 with a point, nine books to G1, nine stones to P; invalid resources never consumed',()=>{
 const {c,P}=make({cls:'spi',lvl:60,sp:30,mats:{}});const st=c.ensure(P,true),id=c.bookId(0);st.a[0]=15;P.mats[id]=9;P.mats.grandstone=9;
 assert.equal(c.labels(15),'15');assert.equal(c.skillUp(0,'book'),false);assert.equal(P.mats[id],9);assert.equal(c.skillUp(0),true);assert.equal(c.labels(st.a[0]),'M1');assert.equal(c.mode(st.a[0]),'book');
 const sp=P.sp;assert.equal(c.skillUp(0,'stone'),false);assert.equal(P.mats.grandstone,9);
 for(let i=2;i<=9;i++){assert.equal(c.useMat(id),true);assert.equal(c.labels(st.a[0]),'M'+i)}
 assert.equal(c.useMat(id),true);assert.equal(c.labels(st.a[0]),'G1');assert.equal(P.mats[id],0);assert.equal(P.sp,sp);
 for(let i=2;i<=9;i++){assert.equal(c.useMat('grandstone'),true);assert.equal(c.labels(st.a[0]),'G'+i)}
 assert.equal(c.useMat('grandstone'),true);assert.equal(c.labels(st.a[0]),'P');assert.equal(st.a[0],34);assert.equal(P.mats.grandstone,0);assert.equal(P.sp,sp);assert.equal(c.skillUp(0),false);assert.match(c.badge(34),/>P</);
});
test('stone selection is not random with multiple eligible skills, and only seal sources drop it',()=>{
 const {c,P,events}=make({cls:'war',lvl:60,sp:0,mats:{grandstone:2}});const st=c.ensure(P,true);st.a[0]=25;st.a[1]=33;assert.equal(c.useMat('grandstone'),false);assert.equal(P.mats.grandstone,2);assert.ok(events.includes('skills'));assert.equal(c.skillUp(1,'stone'),true);assert.equal(P.mats.grandstone,1);assert.equal(st.a[1],34);
 c.Math.random=()=>.29;assert.equal(c.rollTable({}, {},1,'s_s1')[0].id,'grandstone');assert.equal(c.rollTable({}, {},1,'m_wolf').length,0);assert.equal(c.rollTable({}, {},1,'b_boss').length,0);c.Math.random=()=>.31;assert.equal(c.rollTable({}, {},1,'s_s1').length,0)
});
test('tier visual color, effect scale, power, damage and camera shake increase to Perfect Master',()=>{
 const {c,P}=make({cls:'war',lvl:90,sp:0,mats:{}});const st=c.ensure(P,true),ranks=[15,16,25,34],profiles=ranks.map(c.rank),stats=ranks.map(l=>{st.a[0]=l;return c.skStat(0)});
 assert.equal(new Set(profiles.map(x=>x.hi)).size,4);
 for(let i=1;i<4;i++){assert.ok(profiles[i].size>profiles[i-1].size);assert.ok(profiles[i].power>profiles[i-1].power);assert.ok(stats[i].mult>stats[i-1].mult)}
 const shake=new Function(pre.slice(pre.indexOf('const KD_IMPACT='),pre.indexOf('function hurtEnt('))+';return {kdImpactKick,kdImpactOffset,KD_PULSE}')();
 const peaks=profiles.map(t=>{shake.kdImpactKick(t.shake);let peak=0;for(let i=0;i<90;i++)peak=Math.max(peak,Math.hypot(...shake.kdImpactOffset(1/120)));return peak});for(let i=1;i<4;i++)assert.ok(peaks[i]>peaks[i-1]);assert.ok(peaks[3]<.19);assert.deepEqual(shake.kdImpactOffset(.01,false),[0,0,0]);
});
test('each rank accent is bounded and P has additional visual-only rings, veil and particles',()=>{
 const scene=new THREE.Scene(),kicks=[],P={x:0,y:0,z:0,cls:'war'};
 const c=new Function('THREE','scene','P','VQ','gY','innerHeight','renderer','kdImpactKick','lightBurst','PAUSED','update','KD_WEAPON_LENGTH_SCALE',vfx+';return {kdRankCastAccent,KD_SPELL_FX,KD_FX_CAP,tickKdSkillVfx}')(THREE,scene,P,()=>1,()=>0,1080,{getPixelRatio:()=>1},k=>kicks.push(k),()=>{},false,()=>{},1.18);
 const count=[];for(const lv of [15,16,25,34]){c.kdRankCastAccent({lv,t:'slam',col:0xffeeaa});count.push(c.KD_SPELL_FX.length);c.tickKdSkillVfx(3)}
 assert.deepEqual(count,[0,0,1,4]);assert.deepEqual(kicks,['rankNormal','rankMaster','rankGrand','rankPerfect']);for(let i=0;i<40;i++)c.kdRankCastAccent({lv:34,t:'slam'});assert.ok(c.KD_SPELL_FX.length<=c.KD_FX_CAP)
});

test('old specialization-selection event dependencies are gone from the actual bundle sources',()=>{for(const name of ['game_spec.js','game_weapons.js','game_bow.js'])assert.doesNotMatch(read('../src/'+name),/\bSPEC_EL\b|openSpecPick/)})

test('GM test materials grant only to authorized active characters, including the correct class books',()=>{
 const admin=read('../src/game_admin.js'),grant=admin.slice(admin.indexOf('function kdGrantSkillTest('),admin.indexOf('// her yönetici işleminde rol denetimi'));
 for(const [cls,canonical] of Object.entries({war:'war_yikim',mag:'mag_element',spi:'spi_ilahi'})){
  const P={cls,sp:7,mats:{['book_'+canonical+'_0']:3},lvl:10},events=[];
  const makeGrant=(allow,started)=>new Function('staffCan','started','P','KD_FIXED_SPEC','SPECS','KD_GRAND_STONE','save','refreshWins','renderHot','log','admLog','const kdDalOf=p=>KD_FIXED_SPEC[p.cls];'+grant+';return kdGrantSkillTest;')(
   p=>allow&&p==='test',started,P,{[cls]:canonical},{[canonical]:{act:[1,2,3,4,5]}},'grandstone',()=>events.push('save'),()=>events.push('refresh'),()=>events.push('hot'),()=>{},()=>events.push('audit'));
  assert.equal(makeGrant(false,true)('points'),false);assert.equal(makeGrant(true,false)('points'),false);assert.equal(P.sp,7);
  const g=makeGrant(true,true);assert.equal(g('points'),true);assert.equal(P.sp,107);assert.equal(g('books'),true);
  assert.equal(P.mats['book_'+canonical+'_0'],53);for(let i=1;i<5;i++)assert.equal(P.mats['book_'+canonical+'_'+i],50);
  assert.equal(g('stones'),true);assert.equal(P.mats.grandstone,50);assert.equal(P.lvl,10);assert.equal(g('arbitrary'),false);assert.equal(events.filter(x=>x==='save').length,3);assert.equal(events.filter(x=>x==='audit').length,3);
 }
 assert.match(admin,/skilltest:'test'/);assert.match(admin,/data-adm2="skill-test-books"/);
});
test('EXP orb and its outer ring fit inside the reserved middle of the hotbar',()=>{
 const css=read('../../oyun/ui.css'),gap=+css.match(/--kd-gap:(\d+)px/)[1],orb=+css.match(/--kd-orb-size:(\d+)px/)[1];
 assert.ok(orb<=66&&gap>=orb+2*4+4);
 assert.match(css,/grid-template-columns:repeat\(5,50px\) var\(--kd-gap\) repeat\(5,50px\)/);
 assert.match(css,/#kslots>\.k-slot:nth-child\(6\)\{grid-column:7\}/);
 assert.match(css,/width:var\(--kd-orb-size\);height:var\(--kd-orb-size\)/);
});

test('mage keeps four attacks and one shield, Ateş Hayaleti opens as a sixth slot; the eight-skill layout folds into five with a full refund of the lower rank',()=>{
 const P={cls:'mag',lvl:60,sp:2,specInit:1,kdSkillRevision:2,spec:'mag_element',mats:{book_mag_element_5:2,book_mag_element_7:1},ss:{mag_element:{a:[20,5,1,3,12,34,10,4]}},quickSlots:[0,1,2,3,4,5,6,7].map(id=>({kind:'skill',id})).concat({kind:'pot',id:'hp'})};
 const {c}=make(P);c.ensure(P);assert.deepEqual(Array.from(P.ss.mag_element.a),[34,5,4,3,12,1]);
 assert.equal(P.sp,2+15+9);assert.equal(P.mats.book_mag_element_0,2+4);assert.equal(P.mats.book_mag_element_2,1);assert.equal(P.mats.book_mag_element_5,undefined);
 assert.deepEqual(Array.from(P.quickSlots,q=>q&&q.id),[0,1,2,3,4,null,null,null,'hp']);
 assert.deepEqual(Array.from(c.SKILLS(),s=>s.id),['karakure','buzmizrak','golgepence','alevdarbe','runhalka','ateshayalet']);const n=P.sp;c.ensure(P);assert.equal(P.sp,n);
});
