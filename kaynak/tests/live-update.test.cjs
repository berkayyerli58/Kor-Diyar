const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../src/game_coop.js'),'utf8');
const snippet=source.slice(source.indexOf('let kdBuildSeen='),source.indexOf('setInterval(()=>{if(++kdBuildT'));
function setup(){
 let state={},urls=[],notices=[];
 const ctx=vm.createContext({GAME_BUILD:'2026.12.25.164',Date:{now:()=>1000},fetch:async(url,opts)=>{urls.push([url,opts.cache]);return {ok:true,json:async()=>state}},banner:t=>notices.push(t),log:()=>{}});
 vm.runInContext(snippet,ctx);
 return {poll:async(s,poke=false)=>{state=s;await vm.runInContext('kdCheckBuild('+poke+')',ctx);return vm.runInContext('kdReloadAt',ctx)},notices,urls};
}
test('first poll detects a downloaded version newer than the loaded HTML',async()=>{const t=setup();assert.equal(await t.poll({version:'2026.12.25.165',commit:'a',ready:true}),9000);assert.equal(t.notices.length,1)});
test('same package version ignores metadata-only commit changes',async()=>{const t=setup();assert.equal(await t.poll({version:'2026.12.25.164',commit:'a',ready:true}),0);assert.equal(await t.poll({version:'2026.12.25.164',commit:'b',ready:true}),0);assert.equal(t.notices.length,0)});
test('waits for download completion, then schedules safe reload',async()=>{const t=setup();assert.equal(await t.poll({version:'2026.12.25.165',commit:'b',phase:'guncelleniyor',ready:true}),0);assert.equal(await t.poll({version:'2026.12.25.165',commit:'b',phase:'hazir',ready:true}),9000);assert.equal(await t.poll({version:'2026.12.25.165',commit:'b',ready:true}),9000);assert.equal(t.notices.length,1)});
test('legacy launcher falls back to changed commit',async()=>{const t=setup();assert.equal(await t.poll({commit:'a'}),0);assert.equal(await t.poll({commit:'b'}),9000)});
test('not ready does not reload',async()=>{const t=setup();assert.equal(await t.poll({version:'2026.12.25.165',commit:'b',ready:false}),0)});
test('startup check asks the launcher to check now',async()=>{const t=setup();await t.poll({version:'2026.12.25.164',commit:'a'},true);assert.equal(t.urls[0][0],'/__kor_kontrol__');assert.equal(t.urls[0][1],'no-store');assert.match(source,/kdCheckBuild\(true\);\s*function kdReloadHere/)});
