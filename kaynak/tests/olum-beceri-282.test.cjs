require('./denge-ortak.cjs');const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const oku=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),M=oku('src/game_menus.js'),S=oku('src/game_spec.js');
test('ölüm ekranında yalnız iki ücretsiz seçenek vardır; burada başlamak 10 saniye ister',()=>{
 const d=M.slice(M.indexOf("DEAD.innerHTML='<div"),M.indexOf('/* =================== ZİNDAN'));
 assert.deepEqual([...d.matchAll(/data-rv="(\w+)"/g)].map(m=>m[1]),['here','town']);assert.doesNotMatch(d,/P\.gold|akçe/);assert.match(M,/KD_DOG_SN=10/);assert.match(d,/m==='here'&&\(kdDogNeden\|\|kdDogKalan\(\)>0\)/);
 assert.doesNotMatch(oku('src/game_maps.js'),/Yeniden doğmak için/)});
test('oynanan bütün yolların her becerisinde açıklama vardır',()=>{
 const src=S.slice(S.indexOf('const SPECS={'),S.indexOf('// Sekiz yetenekli eski düzen'))+[['src/game_zihin.js','SPECS.war_zihin=','const KD_WAR_DAL'],['src/game_ninja_sanat.js','SPECS.nin_golge=','const KD_NIN_DAL'],['src/game_bs.js','SPECS.mag_silah=','for(const b of SPECS.mag_silah'],['src/game_ay.js','SPECS.spi_ejderha=','const KD_AY_RENK']].map(([f,a,b])=>{const t=oku(f);return t.slice(t.indexOf(a),t.indexOf(b))}).join('\n');
 const P=Function('MATDEF','CLASSES','FXN',src+';return SPECS')({},{},{});
 for(const k of ['war_yikim','war_zihin','mag_element','mag_silah','spi_ejderha','spi_sifa','nin_golge','nin_gok'])for(const b of P[k].act)assert.ok(b.d?.length>25,k+' · '+b.n)});
