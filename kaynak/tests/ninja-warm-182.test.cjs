const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(__dirname+'/../src/game_steady.js','utf8');
function setup(){
 const events=[],c={started:true,me:{},P:{cls:'war',x:0,y:0,z:0},face:0,THREE:{Vector3:class{}},playSnd(){},later(){},kdDepth:0,KD_SPELL_FX:[],kdGlows:[],KD_NIN_MOR:[],console:{warn(){}},
 kdNinSaydam(_,active){events.push(active?'on':'off')},kdNinPuf(){events.push('smoke')},renderWorldFrame(){events.push('draw')},kdPinPrograms(){events.push('pin')},kdClearSkillVfx(){},kdHitFx(){events.push('general')}};
 vm.runInNewContext(src.slice(src.indexOf('let kdWarmed='),src.indexOf('{const old=enterWorld;'))+';this.warm=kdWarmEffects',c);
 return {c,events};
}
test('switching from warrior to Ninja warms camouflage once without repeating common effects',()=>{
 const {c,events}=setup();c.warm();assert.ok(events.includes('general'));assert.ok(!events.includes('on'));
 events.length=0;c.P.cls='nin';c.warm();c.warm();assert.deepEqual(events,['on','smoke','draw','pin','off']);assert.equal(c.kdDepth,0);
});
test('Ninja first warms both paths once',()=>{
 const {c,events}=setup();c.P.cls='nin';c.warm();assert.ok(events.includes('general'));assert.equal(events.filter(v=>v==='on').length,1);events.length=0;c.warm();assert.deepEqual(events,[]);
});
test('active stealth is preserved and failed warmup restores state and can retry',()=>{
 const {c,events}=setup();c.warm();events.length=0;c.P.cls='nin';c.me.kdGizli=true;c.warm();assert.deepEqual(events,[]);
 c.me.kdGizli=false;const render=c.renderWorldFrame,play=c.playSnd,later=c.later;c.renderWorldFrame=()=>{throw Error('test')};c.warm();
 assert.equal(events.at(-1),'off');assert.equal(c.kdDepth,0);assert.equal(c.playSnd,play);assert.equal(c.later,later);
 events.length=0;c.renderWorldFrame=render;c.warm();assert.deepEqual(events,['on','smoke','draw','pin','off']);
});
