const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const opt=read('src/gfx_options.js');
function api(store={}){const c=vm.createContext({localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v}}});vm.runInContext(opt+';this.a={KD_GFX_BASE,KD_GFX_OPTIONS,kdGfxRead,kdGfxWrite}',c);return {...c.a,store}}
test('launcher and game share the same graphics options',()=>assert.equal(read('../oyun/grafik.js'),opt));
test('presets are valid, rise in load and invalid storage falls back',()=>{
 const a=api({kut_gfx:'yok',kut_gx:'{"res":9,"fxq":2}'}),r=a.kdGfxRead();assert.equal(r.preset,'medium');assert.equal(r.values.res,1);assert.equal(r.values.fxq,2);
 for(const p of ['medium','high','ultra'])assert.equal(a.KD_GFX_BASE[p].auto,0,'seçilen kalite kendiliğinden düşmez');
 for(const [k,,list] of a.KD_GFX_OPTIONS){if(k==='auto')continue;const v=['low','medium','high','ultra'].map(p=>a.KD_GFX_BASE[p][k]);v.forEach(x=>assert.ok(list.some(l=>l[0]===x),k));for(let i=1;i<4;i++)assert.ok(v[i]>=v[i-1],k)}
 assert.equal(api({kut_gfx:'high',kut_gx:'bozuk'}).kdGfxRead().values.shadow,3);
});
test('only differences from the preset are stored',()=>{const a=api();a.kdGfxWrite('ultra',{...a.KD_GFX_BASE.ultra,grass:0});assert.equal(a.store.kut_gx,'{"grass":0}');assert.equal(a.kdGfxRead().values.grass,0)});
test('automatic smoothness lowers load when slow, returns slowly and never oscillates quickly',()=>{
 const s=read('src/game_gfx.js'),f=Function(s.slice(s.indexOf('const KD_AUTO='),s.indexOf('const kdAuto={'))+'return kdAutoStep')();
 const st={lv:0,good:0,bad:0,wait:0};for(let i=0;i<30;i++)f(st,33,60);assert.equal(st.lv,5);
 for(let i=0;i<8;i++)f(st,16.7,60);assert.equal(st.lv,5);for(let i=0;i<40;i++)f(st,16.7,60);assert.ok(st.lv<5);
 const b={lv:0,good:0,bad:0,wait:0};let ch=0,o=0;for(let i=0;i<400;i++){f(b,b.lv?16.7:25,60);if(b.lv!==o){ch++;o=b.lv}}assert.ok(ch<14,String(ch));
 const c={lv:0,good:0,bad:0,wait:0};for(let i=0;i<20;i++)f(c,33.4,30);assert.equal(c.lv,0,'30 FPS sınırı yavaşlık sayılmaz');
});
