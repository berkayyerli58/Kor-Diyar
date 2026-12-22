const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),test=require('node:test');
const r=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('replayed projectile targets never break the main loop',()=>{
 const pre=r('base_pre.js'),line=pre.match(/const cfgOf=.*\nconst sizeOf=.*/)[0];
 const {sizeOf}=new Function('CFG',line+';return {sizeOf}')({monsters:{},stones:{},bosses:{}});
 assert.equal(sizeOf({kind:'mob',x:1,z:2}),1);
});
test('sharing a projectile never runs its hit callback',()=>{
 const s=r('src/game_coop.js'),body=s.slice(s.indexOf('function kdWrap('),s.indexOf('kdSkillCastVfx=kdWrap'));
 let hits=0;const out=[];const wrap=new Function('kdFX','kdEmit','kdEnc','let kdReplay=0,kdDepth=0;const kdSharing=()=>true;'+body+';return kdWrap')({},e=>out.push(e),v=>typeof v==='function'?v():v);
 wrap('shoot',()=>{})(1,2,3,()=>hits++);assert.equal(hits,0);assert.equal(out[0][2][3],null);
});
