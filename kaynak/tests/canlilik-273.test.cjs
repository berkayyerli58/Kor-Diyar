const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const oku=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),c=oku('src/game_canlilik.js');
const {kdAtOlumPay:pay,KD_OLUM:O}=Function(c.slice(c.indexOf('const KD_OLUM={'),c.indexOf('const KD_OLUM_KEMIK'))+c.slice(c.indexOf('function kdAtOlumPay('),c.indexOf('function kdAtKemikler('))+';return {kdAtOlumPay,KD_OLUM}')();
test('binili ölüm: at önce şaha kalkar, sonra yan yatar ve öyle kalır; hareket sıçramaz',()=>{
 assert.ok(pay(O.tut,1).saha>.8);assert.equal(pay(0,1).saha,0);assert.ok(Math.abs(pay(5,1).yat)>1.45&&pay(5,1).saha<.001);assert.equal(Math.sign(pay(5,-1).yat),-1);
 let o=pay(0,1);for(let t=.01;t<4;t+=.01){const p=pay(t,1);for(const k of ['saha','yat','y'])assert.ok(Math.abs(p[k]-o[k])<.08,k+' '+t);o=p}
});
test('devriye muhafızı hiçbir haritada yok; büyücünün at üstü temposu aynı, ötekiler hızlandı',()=>{
 for(const f of ['src/game_city.js','src/game_sakura.js','src/game_ayaz.js'])assert.doesNotMatch(oku(f),/Devriye Muhafızı/);
 const v=require('./denge-ortak.cjs').kdDn().binek.sure;assert.ok(v<=.45);const S=cls=>Function('P','kdDn',/const kdBinekSure=.*?;/.exec(oku('src/game_combat.js'))[0]+'return kdBinekSure()')({cls},()=>({binek:{sure:v}}));assert.equal(S('mag'),.6);assert.equal(S('war'),v);
});
test('kademe renkleri sarı, turuncu, kırmızı, alev kırmızısı; düz asa vuruşu eski renginde',()=>{
 const f=oku('src/game_skill_vfx.js'),A=Function(f.slice(f.indexOf('const KD_SKILL_RANK_ART'),f.indexOf('// Unranked'))+';return {A:KD_SKILL_RANK_ART,E:KD_ASA_RENK}')(),ton=h=>{const r=h>>16,g=h>>8&255,b=h&255,M=Math.max(r,g,b),m=Math.min(r,g,b);return ((g-b)/(M-m)*60+360)%360};
 const t=A.A.map(a=>ton(a.hi));assert.ok(t[0]>42&&t[0]<55&&t[1]>25&&t[1]<38&&t[2]<8&&t[3]<22,t.join());assert.equal(A.E[1][1],0xa3caff);
});
