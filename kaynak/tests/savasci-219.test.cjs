// Savaşçı becerileri 219: beş beceri ve sıra, Öfke hareketi, iki elle dönüş, Hamle koşusu, kademeler.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const oku=f=>fs.readFileSync(path.join(__dirname,'../src',f),'utf8'),flow=oku('game_flow.js'),spec=oku('game_spec.js'),sv=oku('game_savasci.js'),hud=oku('game_hud.js');
const hareket=flow.slice(flow.indexOf('const KD_WSK_REST='),flow.indexOf('function kdWarriorSkillClips')),tablo=sv.slice(sv.indexOf('const KD_SAVAS_KADEME='),sv.indexOf('/* Koşu klibi'));
const {M,motion,bas,A,K}=Function('kdSkillRank',hareket+tablo+';return {M:KD_WSK_MOVES,motion:kdWskMotion,bas:kdWskBas,A:KD_SAVAS_AYAR,K:KD_SAVAS_KADEME}')(()=>({index:0}));
test('tam beş beceri, istenen sırayla; kayıt kimlikleri aynı',()=>{
 const act=spec.slice(spec.indexOf('war_yikim:{'),spec.indexOf("ic:'warFury'}]")),id=[...act.matchAll(/\{id:'(\w+)',n:'([^']+)'/g)].map(m=>[m[1],m[2]]);
 assert.equal(id[0][0],'kiyamet');assert.equal(id[0][1],'Hamle');assert.ok(!spec.includes('Kıyamet Darbesi'));
 const L=JSON.parse(hud.match(/KD_ACT_SIRA=\{war_yikim:(\[[\d,]+\])/)[1]);assert.deepEqual(L,[4,3,1,0,2]);assert.equal(new Set(L).size,5);
});
test('Öfke: eller önce göğse toplanır, patlama anında iki yana tam açılır; kademe bedeni de büyütür',()=>{
 for(const [i,ad] of ['fury','fury1','fury2','fury3'].entries()){const t=motion(ad,.45),p=motion(ad,A.ofke.vurus);
  assert.ok(t[0]<0&&t[3]<0&&t[9]>.4&&t[11]>.15,'göğüste, öne kapanık, dizler kırık');assert.ok(p[0]>.4&&p[3]>.4&&p[9]<-.15&&Math.abs(p[11])<.03,'kollar açık, göğüs önde, dizler düz');
  assert.ok(bas(M[ad],.45)[0]>.3&&bas(M[ad],A.ofke.vurus)[0]<-.3,'baş aşağıdan yukarı');
  if(i)assert.ok(t[9]>motion(['fury','fury1','fury2'][i-1],.45)[9]);
  for(const s of [0,1.1])motion(ad,s).slice(0,15).forEach((x,j)=>assert.ok(Math.abs(x-motion('fury',0)[j])<1e-9))}
});
test('Kılıç Çevirme: iki el kabzada, kollar yana açılmaz, tam bir tur',()=>{
 assert.ok(M.spin.iki>.05&&M.spin.iki<.2);for(let t=.35;t<=.85;t+=.05)assert.ok(motion('spin',t)[0]<=0,'sağ el gövde önünde');
 assert.ok(Math.abs(motion('spin',.85)[15]-Math.PI*2)<1e-6);
});
test('Hamle: yaklaşık iki kat hız, 12 m menzil, hasar kılıç temasında',()=>{
 const hiz=Function('CFG','S','KD_SAVAS_AYAR',sv.match(/function kdHamleHiz[^\n]*/)[0]+';return kdHamleHiz')({player:{walk:6}},{mspd:0},A);
 assert.equal(hiz(.05),0);assert.ok(hiz(.5)>=11.5&&hiz(.5)<=14);assert.ok(A.hamle.menzil>=10&&A.hamle.menzil<=12);
 assert.equal(M.hamle.hit,.20);assert.match(sv,/vurAt:\.20,vur:kdHamleVur/);assert.match(sv,/function kdHamleVur[\s\S]*kdHamlePatla[\s\S]*skHit\.call/);
});
test('kademeler artar; efektler diğer oyuncuya gider ve ortak havuza girer',()=>{
 for(const k of ['guc','boy','adet','beden'])for(let i=1;i<4;i++)assert.ok(K[i][k]>K[i-1][k]);
 for(const f of ['kdOfkeBirik','kdOfkePatla','kdDonusTemas','kdHamleAdim','kdHamlePatla'])assert.match(sv,new RegExp(f+"=kdWrap\\('"));
 assert.ok(!/new THREE\.(PointLight|SpotLight|TextureLoader)/.test(sv));
});
test('Öfke simgesi atlasta ve kademeli',()=>{const j=JSON.parse(fs.readFileSync(path.join(__dirname,'../../oyun/assets/ui/yetenekler.json')));assert.equal(j.idx.warFury,41);assert.ok(!hud.includes('kdFuryIcon'));assert.match(hud,/icoPos\('warFury',\d+,f\.lv\)/)});
