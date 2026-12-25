import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src=fs.readFileSync(new URL('../base_pre.js',import.meta.url),'utf8');
test('Mini harita • yerel gün değişimi, hareket ve FPS',()=>{
 const nodes={},$=key=>nodes[key]??={};
 const render=new Function('$',src.slice(src.indexOf('function kdMapReadout('),src.indexOf('function zoneName('))+';return kdMapReadout')($);
 const t=new Date(2026,11,31,23,59,59).getTime();
 render('Kızıl Hisar',4.6,-1.6,60,t);
 assert.equal($('#kdTime').textContent,'23:59:59');assert.equal($('#kdDate').textContent,'31.12.2026');
 assert.equal($('#kdXZ').textContent,'5, -2');assert.equal($('#kdFps').textContent,'60 FPS');
 $('#pos').textContent+=' · Muhtar Tolun 78 m';assert.equal($('#kdFps').textContent,'60 FPS');
 render('Ayaz',0,1,59,t+1000);
 assert.equal($('#kdTime').textContent,'00:00:00');assert.equal($('#kdDate').textContent,'01.01.2027');
 assert.equal($('#pos').textContent,'');assert.equal($('#kdFps').textContent,'59 FPS');assert.equal($('#kdArea').textContent,'Ayaz')
});
test('Ay Çanı • sağ ve alt kenarda açıklama yön değiştirir',()=>{
 const tip={style:{},firstElementChild:{classList:{contains:k=>k==='kd-bell'}}};
 const move=new Function('tip','innerWidth','innerHeight','tipW','tipH',src.slice(src.indexOf('function tipMove(e)'),src.indexOf('\n',src.indexOf("e.clientY+12))+'px'")))+';return tipMove')(tip,1366,768,247,277);
 move({clientX:1360,clientY:760});assert.equal(tip.style.left,'1097px');assert.equal(tip.style.top,'471px');
 move({clientX:1,clientY:2});assert.equal(tip.style.left,'17px');assert.equal(tip.style.top,'14px')
});

test('Mini harita • rota seçimi beyaz FPS satırına hedef veya uzaklık eklemez',()=>{
 const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
 assert.match(read('shell.html'),/#mm #kdMap #kdFps\{[^}]*color:#fff!important/);
 assert.match(read('shell.html'),/<div id="kdFps"><\/div><span id="pos" hidden>/);
 assert.match(read('src/game_yelkor_starter.js'),/querySelector\('button span'\)\.textContent=.*Math\.hypot.*' m'/)
});
