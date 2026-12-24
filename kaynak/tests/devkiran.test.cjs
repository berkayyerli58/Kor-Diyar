const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
const kok=[path.join(__dirname,'../src'),path.join(__dirname,'../kaynak/src')].find(p=>fs.existsSync(p));
const src=fs.readFileSync(path.join(kok,'game_devkiran.js'),'utf8');
const [sans,sure]=new Function(src.match(/const kdDevSans=.*?;\n/s)[0]+'return [kdDevSans,kdDevSure]')();
test('Dev Kıran: sersemletme şansı ve süresi seviyeyle artar, sınırı aşmaz',()=>{
 for(let i=1;i<60;i++){assert.ok(sans(i+1)>=sans(i)&&sans(i)<=85);assert.ok(sure(i+1)>=sure(i)&&sure(i)<=2.6)}
 assert.equal(sans(1),46);
});
test('Dev Kıran: yol kapalıysa mana ve bekleme geri verilir',()=>{
 const f=new Function('P','S','cds','log','let kdDevRush={};'+src.match(/function kdDevIade[^\n]*/)[0]+';return kdDevIade');
 const P={mp:10},cds=[9];f(P,{mp:100},cds,()=>{})({s:{mp:20},i:0},'x');assert.equal(P.mp,30);assert.ok(cds[0]<=.6);
});
