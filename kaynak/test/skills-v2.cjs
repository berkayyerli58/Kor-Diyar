const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('src/game_spec.js','utf8');
const slice=src.slice(src.indexOf('const SPECS='),src.indexOf('// eski SKILLS/SKN'));
const ctx=vm.createContext({FXN:{},P:{spec:'war_yikim',sp:3,ss:{war_yikim:{a:[4,2,0,1],p:[2,1,3]}}}});
vm.runInContext(slice+';globalThis.specs=SPECS;globalThis.state=specState;',ctx);
const all=Object.values(ctx.specs);assert.equal(all.length,8);assert.equal(new Set(all.map(s=>s.cls)).size,4);
const ids=new Set();for(const s of all){assert.equal(s.act.length,7);assert.equal(s.pas.length,0);assert.equal(s.act.filter(a=>a.t==='buff').length,2);for(const [i,a] of s.act.entries()){assert(!ids.has(a.id));ids.add(a.id);assert.equal(a.slot,i);assert(a.mp>0&&a.cd>0&&a.anim&&a.ic);if(i>=5){assert(a.dur>0&&a.v>0&&a.stat);assert.equal(ctx.FXN['sk_'+a.id],a.n)}else assert(a.mult>0)}}
assert.equal(ids.size,56);assert.deepEqual(Array.from(ctx.state().a),[4,2,1,1,1,1,1]);assert.equal(ctx.P.sp,11);ctx.state();assert.equal(ctx.P.sp,11);
ctx.P.spec='asn_golge';assert.deepEqual(Array.from(ctx.state().a),Array(7).fill(1));
console.log('8 specializations, 56 active skills, migration and rank 1 unlock OK');
