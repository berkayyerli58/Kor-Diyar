import fs from 'node:fs';import test from 'node:test';import assert from 'node:assert/strict';
const oku=n=>fs.readFileSync(new URL('../'+n,import.meta.url),'utf8'),kes=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert.ok(i>=0&&j>i,a);return s.slice(i,j)};
const B=oku('base_pre.js'),T=Function(kes(B,'function hash(','/* YELKOR_TERRAIN */')+oku('src/yelkor_terrain.js')+';return {H,riverX,waterY,VILLAGE,YELKOR_SAFAK,YELKOR_KAYNAK,yelkorKaynakY,yelkorKaynakYer,YELKOR_ROADS,yelkorManzara}')();
test('Şafak Sırtı: düz meydan, ırmağa açık bakış, patika doğu yoluna bağlı',()=>{
 const K=T.YELKOR_SAFAK;for(let i=0;i<24;i++){const a=i/24*6.283;assert.ok(Math.abs(T.H(K.x+Math.cos(a)*5.8,K.z+Math.sin(a)*5.8)-K.h)<.05)}
 // göz hizasından karşı kıyı düzlüğüne giden ışın araziye takılmaz
 const rx=T.riverX(30),y0=K.h+3.4,x0=K.x-5;for(let t=.05;t<.93;t+=.02)assert.ok(T.H(x0+(rx+12-x0)*t,K.z+22*t)<y0+(1.4-y0)*t+2,'t='+t.toFixed(2));
 const p=T.YELKOR_ROADS.find(r=>r.id==='safak').points.at(-1);assert.ok(T.YELKOR_ROADS.find(r=>r.id==='east').points.some(q=>q[0]===p[0]&&q[1]===p[1]));assert.ok(T.yelkorManzara(100,12)&&!T.yelkorManzara(60,8))});
test('Karşı yamaç şelalesi: hep aşağı akar, yatak suyun altında kalır, ırmak ağzında biter',()=>{
 const K=T.YELKOR_KAYNAK;let y=1e9;for(let s=0;s<=K.L;s+=.5){const v=T.yelkorKaynakY(s);assert.ok(v<=y+1e-6);y=v}assert.ok(T.yelkorKaynakY(0)-y>14);assert.ok(Math.abs(y-T.waterY(K.b[1]))<.5);
 const ux=(K.b[0]-K.a[0])/K.L,uz=(K.b[1]-K.a[1])/K.L;let alt=0,n=0;for(let s=2;s<K.L-8;s+=1){n++;const k=1.5*Math.sin(s*.13)+.6*Math.sin(s*.31+1);if(T.H(K.a[0]+ux*s-uz*k,K.a[1]+uz*s+ux*k)<T.yelkorKaynakY(s)+.32)alt++}assert.ok(alt/n>.9,alt+'/'+n)});
test('Arazi parçaları: her kademede kenar köşeleri tam, üçgenler yukarı bakar, alan eksiksiz',()=>{
 const f=Function(kes(oku('src/game_orman.js'),'function kdAraziIndeks','function kdAraziBol')+';return kdAraziIndeks')();
 for(const [n,s] of [[40,1],[40,2],[40,4],[50,1],[50,2],[50,5]]){const seg=2*n,I=f(seg,n,0,n,s),v=new Set(I);let alan=0;for(let i=0;i<I.length;i+=3){const [a,b,c]=[0,1,2].map(k=>[I[i+k]%(seg+1),Math.floor(I[i+k]/(seg+1))]),q=(b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1]);assert.ok(q>=0,'ters üçgen '+s);alan+=q/2}
  assert.equal(alan,n*n,'kademe '+s);for(let k=0;k<=n;k++)for(const [x,z] of [[n+k,0],[n+k,n],[n,k],[2*n,k]])assert.ok(v.has(z*(seg+1)+x));if(s>3)assert.ok(I.length/3<n*n*2*.14)}});
test('Sinematik yalnız yeni karakterin ilk girişinde, bir kez; ESC geçer, 10 saniyede biter',()=>{
 const S=oku('src/game_safak.js');assert.match(S,/newChar=function\(\)\{const p=old\.apply\(this,arguments\);if\(p\)p\.safak=1/);assert.match(S,/P\?\.safak===1\)\{P\.safak=0;kdSafakBasla\(\);save\(\)/);assert.match(S,/Escape'\)\)kdSinemaBitir\(\)/);assert.match(S,/if\(t>=10\)kdSinemaBitir\(\)/);
 const Y=Function(kes(S,'const KD_SINEMA_YOL=','const kdSinema=')+';return KD_SINEMA_YOL')();for(let i=1;i<Y.length;i++){assert.ok(Y[i][0]>Y[i-1][0]);const [,x,y,z]=Y[i];assert.ok(y>T.H(x,z)+1.2,'kamera zeminin üstünde '+i);if(Math.abs(x-T.riverX(z))<22)assert.ok(y>T.waterY(z)+1)}});
test('Gökyüzü saati bütün oyuncularda sunucu saatinden gelir',()=>{assert.match(oku('src/game_gok.js'),/U\.tm\.value=\(Date\.now\(\)\+\(typeof kdServerOffset/);assert.match(oku('src/game_yelkor_life.js'),/Date\.now\(\)\+kdServerOffset/)});
